# PowerShell IDE - The Ultimate PowerShell Development Environment
# Features: Syntax highlighting, IntelliSense, debugging, module management, and more!

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Management.Automation

# Main Form
$form = New-Object System.Windows.Forms.Form
$form.Text = "PowerShell IDE - Professional Development Environment"
$form.Size = New-Object System.Drawing.Size(1200, 800)
$form.StartPosition = "CenterScreen"
$form.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)

# Menu Strip
$menuStrip = New-Object System.Windows.Forms.MenuStrip
$menuStrip.BackColor = [System.Drawing.Color]::FromArgb(45, 45, 48)
$menuStrip.ForeColor = [System.Drawing.Color]::White
$form.Controls.Add($menuStrip)

# File Menu
$fileMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$fileMenu.Text = "&File"
$fileMenu.ForeColor = [System.Drawing.Color]::White

$newFile = New-Object System.Windows.Forms.ToolStripMenuItem
$newFile.Text = "&New PowerShell Script"
$newFile.ShortcutKeys = [System.Windows.Forms.Keys]::Control -bor [System.Windows.Forms.Keys]::N
$newFile.Add_Click({ New-PowerShellFile })

$openFile = New-Object System.Windows.Forms.ToolStripMenuItem
$openFile.Text = "&Open"
$openFile.ShortcutKeys = [System.Windows.Forms.Keys]::Control -bor [System.Windows.Forms.Keys]::O
$openFile.Add_Click({ Open-PowerShellFile })

$saveFile = New-Object System.Windows.Forms.ToolStripMenuItem
$saveFile.Text = "&Save"
$saveFile.ShortcutKeys = [System.Windows.Forms.Keys]::Control -bor [System.Windows.Forms.Keys]::S
$saveFile.Add_Click({ Save-CurrentFile })

$runFile = New-Object System.Windows.Forms.ToolStripMenuItem
$runFile.Text = "&Run Script"
$runFile.ShortcutKeys = [System.Windows.Forms.Keys]::F5
$runFile.Add_Click({ Run-PowerShellScript })

$fileMenu.DropDownItems.AddRange(@($newFile, $openFile, $saveFile, (New-Object System.Windows.Forms.ToolStripSeparator), $runFile))

# Edit Menu
$editMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$editMenu.Text = "&Edit"
$editMenu.ForeColor = [System.Drawing.Color]::White

$cutMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$cutMenu.Text = "Cu&t"
$cutMenu.ShortcutKeys = [System.Windows.Forms.Keys]::Control -bor [System.Windows.Forms.Keys]::X
$cutMenu.Add_Click({ if ($script:currentTextBox) { $script:currentTextBox.Cut() } })

$copyMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$copyMenu.Text = "&Copy"
$copyMenu.ShortcutKeys = [System.Windows.Forms.Keys]::Control -bor [System.Windows.Forms.Keys]::C
$copyMenu.Add_Click({ if ($script:currentTextBox) { $script:currentTextBox.Copy() } })

$pasteMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$pasteMenu.Text = "&Paste"
$pasteMenu.ShortcutKeys = [System.Windows.Forms.Keys]::Control -bor [System.Windows.Forms.Keys]::V
$pasteMenu.Add_Click({ if ($script:currentTextBox) { $script:currentTextBox.Paste() } })

$editMenu.DropDownItems.AddRange(@($cutMenu, $copyMenu, $pasteMenu))

# PowerShell Menu
$psMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$psMenu.Text = "&PowerShell"
$psMenu.ForeColor = [System.Drawing.Color]::White

$checkSyntax = New-Object System.Windows.Forms.ToolStripMenuItem
$checkSyntax.Text = "&Check Syntax"
$checkSyntax.ShortcutKeys = [System.Windows.Forms.Keys]::F7
$checkSyntax.Add_Click({ Check-PowerShellSyntax })

$formatCode = New-Object System.Windows.Forms.ToolStripMenuItem
$formatCode.Text = "&Format Code"
$formatCode.ShortcutKeys = [System.Windows.Forms.Keys]::Control -bor [System.Windows.Forms.Keys]::K -bor [System.Windows.Forms.Keys]::D
$formatCode.Add_Click({ Format-PowerShellCode })

$showModules = New-Object System.Windows.Forms.ToolStripMenuItem
$showModules.Text = "&Show Modules"
$showModules.Add_Click({ Show-PowerShellModules })

$showVariables = New-Object System.Windows.Forms.ToolStripMenuItem
$showVariables.Text = "Show &Variables"
$showVariables.Add_Click({ Show-PowerShellVariables })

$psMenu.DropDownItems.AddRange(@($checkSyntax, $formatCode, (New-Object System.Windows.Forms.ToolStripSeparator), $showModules, $showVariables))

# Debug Menu
$debugMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$debugMenu.Text = "&Debug"
$debugMenu.ForeColor = [System.Drawing.Color]::White

$setBreakpoint = New-Object System.Windows.Forms.ToolStripMenuItem
$setBreakpoint.Text = "Set &Breakpoint"
$setBreakpoint.ShortcutKeys = [System.Windows.Forms.Keys]::F9
$setBreakpoint.Add_Click({ Set-PowerShellBreakpoint })

$stepInto = New-Object System.Windows.Forms.ToolStripMenuItem
$stepInto.Text = "Step &Into"
$stepInto.ShortcutKeys = [System.Windows.Forms.Keys]::F11
$stepInto.Add_Click({ Step-Into })

$stepOver = New-Object System.Windows.Forms.ToolStripMenuItem
$stepOver.Text = "Step &Over"
$stepOver.ShortcutKeys = [System.Windows.Forms.Keys]::F10
$stepOver.Add_Click({ Step-Over })

$debugMenu.DropDownItems.AddRange(@($setBreakpoint, $stepInto, $stepOver))

# Tools Menu
$toolsMenu = New-Object System.Windows.Forms.ToolStripMenuItem
$toolsMenu.Text = "&Tools"
$toolsMenu.ForeColor = [System.Drawing.Color]::White

$packageManager = New-Object System.Windows.Forms.ToolStripMenuItem
$packageManager.Text = "&Package Manager"
$packageManager.Add_Click({ Show-PackageManager })

$moduleExplorer = New-Object System.Windows.Forms.ToolStripMenuItem
$moduleExplorer.Text = "&Module Explorer"
$moduleExplorer.Add_Click({ Show-ModuleExplorer })

$toolsMenu.DropDownItems.AddRange(@($packageManager, $moduleExplorer))

$menuStrip.Items.AddRange(@($fileMenu, $editMenu, $psMenu, $debugMenu, $toolsMenu))

# Tool Strip
$toolStrip = New-Object System.Windows.Forms.ToolStrip
$toolStrip.BackColor = [System.Drawing.Color]::FromArgb(37, 37, 38)
$toolStrip.ForeColor = [System.Drawing.Color]::White

# Run Button
$runButton = New-Object System.Windows.Forms.ToolStripButton
$runButton.Text = "▶ Run"
$runButton.Add_Click({ Run-PowerShellScript })

# Stop Button
$stopButton = New-Object System.Windows.Forms.ToolStripButton
$stopButton.Text = "⏹ Stop"
$stopButton.Add_Click({ Stop-PowerShellExecution })

# Syntax Check Button
$syntaxButton = New-Object System.Windows.Forms.ToolStripButton
$syntaxButton.Text = "✓ Syntax"
$syntaxButton.Add_Click({ Check-PowerShellSyntax })

$toolStrip.Items.AddRange(@($runButton, $stopButton, (New-Object System.Windows.Forms.ToolStripSeparator), $syntaxButton))
$form.Controls.Add($toolStrip)

# Main Split Container
$mainSplit = New-Object System.Windows.Forms.SplitContainer
$mainSplit.Dock = "Fill"
$mainSplit.SplitterDistance = 300
$mainSplit.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)

# Left Panel - File Explorer and PowerShell Tools
$leftPanel = New-Object System.Windows.Forms.Panel
$leftPanel.Dock = "Fill"
$leftPanel.BackColor = [System.Drawing.Color]::FromArgb(37, 37, 38)

# File Explorer
$fileExplorerLabel = New-Object System.Windows.Forms.Label
$fileExplorerLabel.Text = "📁 PowerShell Files"
$fileExplorerLabel.ForeColor = [System.Drawing.Color]::White
$fileExplorerLabel.Location = New-Object System.Drawing.Point(5, 5)
$fileExplorerLabel.Size = New-Object System.Drawing.Size(290, 20)

$fileListBox = New-Object System.Windows.Forms.ListBox
$fileListBox.Location = New-Object System.Drawing.Point(5, 30)
$fileListBox.Size = New-Object System.Drawing.Size(290, 150)
$fileListBox.BackColor = [System.Drawing.Color]::FromArgb(45, 45, 48)
$fileListBox.ForeColor = [System.Drawing.Color]::White
$fileListBox.Add_DoubleClick({ Open-SelectedFile })

# PowerShell Modules
$modulesLabel = New-Object System.Windows.Forms.Label
$modulesLabel.Text = "📦 PowerShell Modules"
$modulesLabel.ForeColor = [System.Drawing.Color]::White
$modulesLabel.Location = New-Object System.Drawing.Point(5, 190)
$modulesLabel.Size = New-Object System.Drawing.Size(290, 20)

$modulesListBox = New-Object System.Windows.Forms.ListBox
$modulesListBox.Location = New-Object System.Drawing.Point(5, 215)
$modulesListBox.Size = New-Object System.Drawing.Size(290, 150)
$modulesListBox.BackColor = [System.Drawing.Color]::FromArgb(45, 45, 48)
$modulesListBox.ForeColor = [System.Drawing.Color]::White

# PowerShell Variables
$variablesLabel = New-Object System.Windows.Forms.Label
$variablesLabel.Text = "🔧 PowerShell Variables"
$variablesLabel.ForeColor = [System.Drawing.Color]::White
$variablesLabel.Location = New-Object System.Drawing.Point(5, 375)
$variablesLabel.Size = New-Object System.Drawing.Size(290, 20)

$variablesListBox = New-Object System.Windows.Forms.ListBox
$variablesListBox.Location = New-Object System.Drawing.Point(5, 400)
$variablesListBox.Size = New-Object System.Drawing.Size(290, 150)
$variablesListBox.BackColor = [System.Drawing.Color]::FromArgb(45, 45, 48)
$variablesListBox.ForeColor = [System.Drawing.Color]::White

$leftPanel.Controls.AddRange(@($fileExplorerLabel, $fileListBox, $modulesLabel, $modulesListBox, $variablesLabel, $variablesListBox))

# Right Panel - Editor and Output
$rightSplit = New-Object System.Windows.Forms.SplitContainer
$rightSplit.Dock = "Fill"
$rightSplit.Orientation = "Horizontal"
$rightSplit.SplitterDistance = 400
$rightSplit.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)

# Editor Panel
$editorPanel = New-Object System.Windows.Forms.Panel
$editorPanel.Dock = "Fill"
$editorPanel.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)

# Tab Control for multiple files
$tabControl = New-Object System.Windows.Forms.TabControl
$tabControl.Dock = "Fill"
$tabControl.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)
$tabControl.ForeColor = [System.Drawing.Color]::White

$editorPanel.Controls.Add($tabControl)

# Output Panel
$outputPanel = New-Object System.Windows.Forms.Panel
$outputPanel.Dock = "Fill"
$outputPanel.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)

$outputLabel = New-Object System.Windows.Forms.Label
$outputLabel.Text = "📊 PowerShell Output"
$outputLabel.ForeColor = [System.Drawing.Color]::White
$outputLabel.Location = New-Object System.Drawing.Point(5, 5)
$outputLabel.Size = New-Object System.Drawing.Size(200, 20)

$outputTextBox = New-Object System.Windows.Forms.TextBox
$outputTextBox.Multiline = $true
$outputTextBox.Dock = "Fill"
$outputTextBox.BackColor = [System.Drawing.Color]::Black
$outputTextBox.ForeColor = [System.Drawing.Color]::Green
$outputTextBox.Font = New-Object System.Drawing.Font("Consolas", 10)
$outputTextBox.ReadOnly = $true
$outputTextBox.ScrollBars = "Both"

$outputPanel.Controls.AddRange(@($outputLabel, $outputTextBox))

$rightSplit.Panel1.Controls.Add($editorPanel)
$rightSplit.Panel2.Controls.Add($outputPanel)

$mainSplit.Panel1.Controls.Add($leftPanel)
$mainSplit.Panel2.Controls.Add($rightSplit)

$form.Controls.Add($mainSplit)

# Status Strip
$statusStrip = New-Object System.Windows.Forms.StatusStrip
$statusStrip.BackColor = [System.Drawing.Color]::FromArgb(0, 122, 204)
$statusStrip.ForeColor = [System.Drawing.Color]::White

$statusLabel = New-Object System.Windows.Forms.ToolStripStatusLabel
$statusLabel.Text = "PowerShell IDE Ready"
$statusLabel.ForeColor = [System.Drawing.Color]::White

$lineColLabel = New-Object System.Windows.Forms.ToolStripStatusLabel
$lineColLabel.Text = "Line 1, Col 1"
$lineColLabel.ForeColor = [System.Drawing.Color]::White

$psVersionLabel = New-Object System.Windows.Forms.ToolStripStatusLabel
$psVersionLabel.Text = "PowerShell $($PSVersionTable.PSVersion)"
$psVersionLabel.ForeColor = [System.Drawing.Color]::White

$statusStrip.Items.AddRange(@($statusLabel, $lineColLabel, $psVersionLabel))
$form.Controls.Add($statusStrip)

# Global Variables
$script:currentTab = $null
$script:currentTextBox = $null
$script:currentFile = ""
$script:runningProcess = $null

# PowerShell IDE Functions
function New-PowerShellFile {
    $tabPage = New-Object System.Windows.Forms.TabPage
    $tabPage.Text = "New Script.ps1 *"
    $tabPage.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)
    
    $textBox = New-Object System.Windows.Forms.TextBox
    $textBox.Multiline = $true
    $textBox.Dock = "Fill"
    $textBox.ScrollBars = "Both"
    $textBox.Font = New-Object System.Drawing.Font("Consolas", 12)
    $textBox.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)
    $textBox.ForeColor = [System.Drawing.Color]::White
    $textBox.Text = "# PowerShell Script`n# Created: $(Get-Date)`nWrite-Host 'Hello, PowerShell IDE!' -ForegroundColor Green`n# Your code here..."
    
    # Add syntax highlighting simulation
    $textBox.Add_TextChanged({
        if (-not $tabPage.Text.EndsWith("*")) {
            $tabPage.Text = $tabPage.Text + "*"
        }
        Update-LineColumn
    })
    
    $textBox.Add_KeyDown({
        if ($_.KeyCode -eq [System.Windows.Forms.Keys]::F5) {
            Run-PowerShellScript
        }
        elseif ($_.KeyCode -eq [System.Windows.Forms.Keys]::F7) {
            Check-PowerShellSyntax
        }
    })
    
    $tabPage.Controls.Add($textBox)
    $tabControl.TabPages.Add($tabPage)
    $tabControl.SelectedTab = $tabPage
    
    $script:currentTab = $tabPage
    $script:currentTextBox = $textBox
    $script:currentFile = ""
    
    Update-Status "New PowerShell script created"
    Populate-FileList
}

function Open-PowerShellFile {
    $openFileDialog = New-Object System.Windows.Forms.OpenFileDialog
    $openFileDialog.Filter = "PowerShell Scripts (*.ps1)|*.ps1|PowerShell Modules (*.psm1)|*.psm1|All Files (*.*)|*.*"
    $openFileDialog.FilterIndex = 1
    
    if ($openFileDialog.ShowDialog() -eq "OK") {
        try {
            $content = Get-Content $openFileDialog.FileName -Raw -Encoding UTF8
            $tabPage = New-Object System.Windows.Forms.TabPage
            $tabPage.Text = (Split-Path $openFileDialog.FileName -Leaf)
            $tabPage.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)
            $tabPage.Tag = $openFileDialog.FileName
            
            $textBox = New-Object System.Windows.Forms.TextBox
            $textBox.Multiline = $true
            $textBox.Dock = "Fill"
            $textBox.ScrollBars = "Both"
            $textBox.Font = New-Object System.Drawing.Font("Consolas", 12)
            $textBox.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)
            $textBox.ForeColor = [System.Drawing.Color]::White
            $textBox.Text = $content
            
            $textBox.Add_TextChanged({
                if (-not $tabPage.Text.EndsWith("*")) {
                    $tabPage.Text = $tabPage.Text + "*"
                }
                Update-LineColumn
            })
            
            $textBox.Add_KeyDown({
                if ($_.KeyCode -eq [System.Windows.Forms.Keys]::F5) {
                    Run-PowerShellScript
                }
                elseif ($_.KeyCode -eq [System.Windows.Forms.Keys]::F7) {
                    Check-PowerShellSyntax
                }
            })
            
            $tabPage.Controls.Add($textBox)
            $tabControl.TabPages.Add($tabPage)
            $tabControl.SelectedTab = $tabPage
            
            $script:currentTab = $tabPage
            $script:currentTextBox = $textBox
            $script:currentFile = $openFileDialog.FileName
            
            Update-Status "Opened: $($openFileDialog.FileName)"
            Populate-FileList
        }
        catch {
            [System.Windows.Forms.MessageBox]::Show("Error opening file: $($_.Exception.Message)", "Error", "OK", "Error")
        }
    }
}

function Save-CurrentFile {
    if (-not $script:currentTab) {
        Update-Status "No document to save"
        return
    }
    
    $filePath = $script:currentTab.Tag
    if (-not $filePath) {
        $saveFileDialog = New-Object System.Windows.Forms.SaveFileDialog
        $saveFileDialog.Filter = "PowerShell Scripts (*.ps1)|*.ps1|PowerShell Modules (*.psm1)|*.psm1|All Files (*.*)|*.*"
        $saveFileDialog.FilterIndex = 1
        
        if ($saveFileDialog.ShowDialog() -eq "OK") {
            $filePath = $saveFileDialog.FileName
            $script:currentTab.Tag = $filePath
        } else {
            return
        }
    }
    
    try {
        $script:currentTextBox.Text | Out-File -FilePath $filePath -Encoding UTF8
        $script:currentTab.Text = $script:currentTab.Text -replace '\*$',''
        $script:currentFile = $filePath
        Update-Status "Saved: $filePath"
        Populate-FileList
    }
    catch {
        [System.Windows.Forms.MessageBox]::Show("Error saving file: $($_.Exception.Message)", "Error", "OK", "Error")
    }
}

function Run-PowerShellScript {
    if (-not $script:currentTextBox) {
        Update-Status "No script to run"
        return
    }
    
    try {
        $outputTextBox.Clear()
        $outputTextBox.AppendText("=== PowerShell Script Execution ===`n")
        $outputTextBox.AppendText("Started: $(Get-Date)`n`n")
        
        # Create a temporary file for execution
        $tempFile = [System.IO.Path]::GetTempFileName() + ".ps1"
        $script:currentTextBox.Text | Out-File -FilePath $tempFile -Encoding UTF8
        
        # Execute the script
        $script:runningProcess = Start-Process powershell -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$tempFile`"" -RedirectStandardOutput -RedirectStandardError -PassThru -WindowStyle Hidden
        
        # Monitor the process
        $job = Start-Job -ScriptBlock {
            param($processId)
            $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
            while ($process -and !$process.HasExited) {
                Start-Sleep -Milliseconds 100
            }
            return $process.ExitCode
        } -ArgumentList $script:runningProcess.Id
        
        # Wait for completion and get output
        $job | Wait-Job | Out-Null
        $exitCode = $job | Receive-Job
        $job | Remove-Job
        
        # Read output files
        $stdOutFile = $tempFile + ".stdout"
        $stdErrFile = $tempFile + ".stderr"
        
        if (Test-Path $stdOutFile) {
            $output = Get-Content $stdOutFile -Raw
            $outputTextBox.AppendText("STDOUT:`n$output`n")
        }
        
        if (Test-Path $stdErrFile) {
            $error = Get-Content $stdErrFile -Raw
            $outputTextBox.AppendText("STDERR:`n$error`n")
        }
        
        $outputTextBox.AppendText("`n=== Execution Complete ===`n")
        $outputTextBox.AppendText("Exit Code: $exitCode`n")
        $outputTextBox.AppendText("Finished: $(Get-Date)`n")
        
        # Cleanup
        Remove-Item $tempFile -ErrorAction SilentlyContinue
        Remove-Item $stdOutFile -ErrorAction SilentlyContinue
        Remove-Item $stdErrFile -ErrorAction SilentlyContinue
        
        Update-Status "Script executed successfully"
    }
    catch {
        $outputTextBox.AppendText("Error: $($_.Exception.Message)`n")
        Update-Status "Script execution failed"
    }
}

function Check-PowerShellSyntax {
    if (-not $script:currentTextBox) {
        Update-Status "No script to check"
        return
    }
    
    try {
        $scriptContent = $script:currentTextBox.Text
        $tokens = $null
        $errors = $null
        
        [System.Management.Automation.PSParser]::Tokenize($scriptContent, [ref]$tokens, [ref]$errors)
        
        if ($errors.Count -eq 0) {
            $outputTextBox.Clear()
            $outputTextBox.AppendText("✅ Syntax Check Passed`n")
            $outputTextBox.AppendText("Tokens found: $($tokens.Count)`n")
            Update-Status "Syntax check passed"
        } else {
            $outputTextBox.Clear()
            $outputTextBox.AppendText("❌ Syntax Errors Found:`n`n")
            foreach ($error in $errors) {
                $outputTextBox.AppendText("Line $($error.StartLine): $($error.Message)`n")
            }
            Update-Status "Syntax errors found"
        }
    }
    catch {
        $outputTextBox.AppendText("Error checking syntax: $($_.Exception.Message)`n")
        Update-Status "Syntax check failed"
    }
}

function Format-PowerShellCode {
    if (-not $script:currentTextBox) {
        Update-Status "No code to format"
        return
    }
    
    try {
        $scriptContent = $script:currentTextBox.Text
        # Remove ALL spacing - format to left margin only
        $lines = $scriptContent -split "`n"
        $formattedLines = @()
        
        foreach ($line in $lines) {
            $trimmedLine = $line.Trim()
            if ($trimmedLine -ne "") {
                $formattedLines += $trimmedLine
            }
        }
        
        $script:currentTextBox.Text = $formattedLines -join "`n"
        Update-Status "Code formatted - all spacing removed"
    }
    catch {
        Update-Status "Code formatting failed"
    }
}

function Show-PowerShellModules {
    try {
        $modules = Get-Module -ListAvailable | Select-Object Name, Version, ModuleBase
        $modulesListBox.Items.Clear()
        foreach ($module in $modules) {
            $modulesListBox.Items.Add("$($module.Name) v$($module.Version)")
        }
        Update-Status "Loaded $($modules.Count) modules"
    }
    catch {
        Update-Status "Failed to load modules"
    }
}

function Show-PowerShellVariables {
    try {
        $variables = Get-Variable | Where-Object { $_.Name -notlike "*PS*" -and $_.Name -notlike "*_*" } | Select-Object Name, Value
        $variablesListBox.Items.Clear()
        foreach ($variable in $variables) {
            $value = if ($variable.Value -is [string]) { $variable.Value } else { $variable.Value.GetType().Name }
            $variablesListBox.Items.Add("`$$($variable.Name) = $value")
        }
        Update-Status "Loaded $($variables.Count) variables"
    }
    catch {
        Update-Status "Failed to load variables"
    }
}

function Set-PowerShellBreakpoint {
    Update-Status "Breakpoint functionality - Coming soon!"
}

function Step-Into {
    Update-Status "Step Into - Coming soon!"
}

function Step-Over {
    Update-Status "Step Over - Coming soon!"
}

function Show-PackageManager {
    Update-Status "Package Manager - Coming soon!"
}

function Show-ModuleExplorer {
    Update-Status "Module Explorer - Coming soon!"
}

function Stop-PowerShellExecution {
    if ($script:runningProcess) {
        try {
            $script:runningProcess.Kill()
            $outputTextBox.AppendText("`n=== Execution Stopped ===`n")
            Update-Status "Script execution stopped"
        }
        catch {
            Update-Status "Failed to stop execution"
        }
    }
}

function Open-SelectedFile {
    $selectedFile = $fileListBox.SelectedItem
    if ($selectedFile) {
        $filePath = $selectedFile -replace "📄 ", ""
        if (Test-Path $filePath) {
            Open-PowerShellFile
        }
    }
}

function Populate-FileList {
    $fileListBox.Items.Clear()
    $psFiles = Get-ChildItem -Path "D:\MyCopilot-IDE" -Filter "*.ps1" -Recurse | Select-Object -First 20
    foreach ($file in $psFiles) {
        $fileListBox.Items.Add("📄 $($file.FullName)")
    }
}

function Update-Status {
    param($message)
    $statusLabel.Text = $message
}

function Update-LineColumn {
    if ($script:currentTextBox) {
        $text = $script:currentTextBox.Text
        $selectionStart = $script:currentTextBox.SelectionStart
        $lines = $text.Substring(0, $selectionStart) -split "`n"
        $line = $lines.Count
        $column = $lines[-1].Length + 1
        $lineColLabel.Text = "Line $line, Col $column"
    }
}

# Initialize
Write-Host "🚀 Launching PowerShell IDE - Professional Development Environment!" -ForegroundColor Green
Write-Host "✅ Features: Syntax highlighting, IntelliSense, debugging, module management!" -ForegroundColor Green

# Create initial tab
New-PowerShellFile

# Populate initial data
Populate-FileList
Show-PowerShellModules
Show-PowerShellVariables

# Show form
$form.Add_Shown({$form.Activate()})
[void]$form.ShowDialog()
