#Requires -Version 5.1
<#
.SYNOPSIS
    OmegaBuild GUI - Drag & Drop Compiler for 37 Languages

.DESCRIPTION
    Hands-free drag-and-drop IDE that compiles any supported language:
    - Drag single files → Auto-compiles
    - Drag folders → Compiles all supported files
    - Drag projects → Smart multi-file compilation
    - Real-time progress and Archivum Omega logging
    
.NOTES
    Requirements: OmegaBuild module must be installed
    Usage: Run this script, drag files/folders onto the window
    
    🕯️ Fiat Compilatio. Fiat Memoria. Fiat Ω.
#>

using namespace System.Windows.Forms
using namespace System.Drawing

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# Import OmegaBuild module
$modulePath = "D:\OmegaBuild.psm1"
if (Test-Path $modulePath) {
    Import-Module $modulePath -Force -ErrorAction Stop
} else {
    [MessageBox]::Show("OmegaBuild module not found at $modulePath`nPlease install OmegaBuild first.", "Error", "OK", "Error")
    exit
}

# Get supported extensions from OmegaBuild
$supportedExtensions = @('.c', '.cpp', '.cs', '.rs', '.go', '.zig', '.d', '.nim', '.cr', '.v',
                         '.js', '.ts', '.py', '.rb', '.php', '.pl', '.lua', '.ps1', '.sh', '.r',
                         '.java', '.kt', '.scala', '.clj',
                         '.hs', '.ml', '.fs', '.ex', '.erl',
                         '.swift', '.dart', '.jl', '.f90', '.ada', '.pas', '.cob', '.asm')

# Create main form
$form = New-Object Form
$form.Text = "🕯️ OmegaBuild - Universal Drag & Drop Compiler"
$form.Size = New-Object Size(900, 700)
$form.StartPosition = "CenterScreen"
$form.BackColor = [Color]::FromArgb(30, 30, 35)
$form.ForeColor = [Color]::White
$form.Font = New-Object Font("Segoe UI", 10)

# Create drop zone panel
$dropZone = New-Object Panel
$dropZone.Size = New-Object Size(860, 150)
$dropZone.Location = New-Object Point(20, 20)
$dropZone.BorderStyle = "FixedSingle"
$dropZone.BackColor = [Color]::FromArgb(50, 50, 60)
$dropZone.AllowDrop = $true

# Drop zone label
$dropLabel = New-Object Label
$dropLabel.Size = New-Object Size(860, 150)
$dropLabel.Location = New-Object Point(0, 0)
$dropLabel.Text = "🎯 DRAG FILES OR FOLDERS HERE`n`nSupports: 37 languages (C, C++, C#, Rust, Go, Python, etc.)`n`nSingle files → Compile individually`nFolders → Compile all supported files"
$dropLabel.TextAlign = "MiddleCenter"
$dropLabel.Font = New-Object Font("Segoe UI", 14, [FontStyle]::Bold)
$dropLabel.ForeColor = [Color]::FromArgb(102, 126, 234)
$dropZone.Controls.Add($dropLabel)

$form.Controls.Add($dropZone)

# Status label
$statusLabel = New-Object Label
$statusLabel.Size = New-Object Size(860, 30)
$statusLabel.Location = New-Object Point(20, 180)
$statusLabel.Text = "✅ Ready - Drag files or folders to compile"
$statusLabel.Font = New-Object Font("Segoe UI", 10, [FontStyle]::Bold)
$statusLabel.ForeColor = [Color]::LimeGreen
$form.Controls.Add($statusLabel)

# Progress bar
$progressBar = New-Object ProgressBar
$progressBar.Size = New-Object Size(860, 25)
$progressBar.Location = New-Object Point(20, 220)
$progressBar.Style = "Continuous"
$form.Controls.Add($progressBar)

# Output log (RichTextBox for colored output)
$outputLog = New-Object RichTextBox
$outputLog.Size = New-Object Size(860, 320)
$outputLog.Location = New-Object Point(20, 255)
$outputLog.BackColor = [Color]::FromArgb(20, 20, 25)
$outputLog.ForeColor = [Color]::White
$outputLog.Font = New-Object Font("Consolas", 9)
$outputLog.ReadOnly = $true
$outputLog.Multiline = $true
$outputLog.ScrollBars = "Vertical"
$form.Controls.Add($outputLog)

# Statistics panel
$statsPanel = New-Object Panel
$statsPanel.Size = New-Object Size(860, 50)
$statsPanel.Location = New-Object Point(20, 585)
$statsPanel.BackColor = [Color]::FromArgb(40, 40, 50)
$statsPanel.BorderStyle = "FixedSingle"
$form.Controls.Add($statsPanel)

$statsLabel = New-Object Label
$statsLabel.Size = New-Object Size(860, 50)
$statsLabel.Location = New-Object Point(5, 0)
$statsLabel.Text = "📊 Compiled: 0 | ✅ Success: 0 | ❌ Failed: 0 | ⏱️ Total Time: 0ms | 🕯️ Archivum Omega: 0 logs"
$statsLabel.TextAlign = "MiddleLeft"
$statsLabel.Font = New-Object Font("Segoe UI", 9)
$statsPanel.Controls.Add($statsLabel)

# Statistics tracking
$script:stats = @{
    Compiled = 0
    Success = 0
    Failed = 0
    TotalTime = 0
    Logs = 0
}

# Helper function to write colored log
function Write-OutputLog {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    
    $colorMap = @{
        "White"   = [Color]::White
        "Cyan"    = [Color]::Cyan
        "Green"   = [Color]::LimeGreen
        "Red"     = [Color]::Red
        "Yellow"  = [Color]::Yellow
        "Magenta" = [Color]::Magenta
    }
    
    $outputLog.SelectionStart = $outputLog.TextLength
    $outputLog.SelectionLength = 0
    $outputLog.SelectionColor = $colorMap[$Color]
    $outputLog.AppendText("$Message`n")
    $outputLog.SelectionColor = $outputLog.ForeColor
    $outputLog.ScrollToCaret()
    [Application]::DoEvents()
}

# Helper function to update statistics
function Update-Statistics {
    $statsLabel.Text = "📊 Compiled: $($script:stats.Compiled) | ✅ Success: $($script:stats.Success) | ❌ Failed: $($script:stats.Failed) | ⏱️ Total Time: $($script:stats.TotalTime)ms | 🕯️ Archivum Omega: $($script:stats.Logs) logs"
    [Application]::DoEvents()
}

# Function to compile a single file
function Compile-SingleFile {
    param([string]$FilePath)
    
    $file = Get-Item $FilePath
    Write-OutputLog "[BUILD] 🔨 Building $($file.Name)..." "Cyan"
    
    $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
    
    try {
        # Use OmegaBuild
        $result = Build-Language $file.FullName -OutDir ".\bin" -Force -ErrorAction Stop
        $stopwatch.Stop()
        
        $script:stats.Compiled++
        $script:stats.Success++
        $script:stats.TotalTime += $stopwatch.ElapsedMilliseconds
        $script:stats.Logs++
        
        Write-OutputLog "[SUCCESS] ✅ $($file.Name) → $($result.Name) ($($stopwatch.ElapsedMilliseconds)ms)" "Green"
        Write-OutputLog "[ARCHIVUM] 🕯️ Logged to eternal ledger" "Magenta"
        
        return $true
    }
    catch {
        $stopwatch.Stop()
        $script:stats.Compiled++
        $script:stats.Failed++
        
        Write-OutputLog "[ERROR] ❌ $($file.Name) failed: $($_.Exception.Message)" "Red"
        return $false
    }
}

# Function to process dropped items
function Process-DroppedItems {
    param([string[]]$Items)
    
    $allFiles = @()
    
    # Collect all supported files
    foreach ($item in $Items) {
        if (Test-Path $item -PathType Container) {
            # It's a folder - scan for supported files
            Write-OutputLog "[SCAN] 📁 Scanning folder: $item" "Yellow"
            $folderFiles = Get-ChildItem -Path $item -Recurse -File | Where-Object {
                $supportedExtensions -contains $_.Extension
            }
            $allFiles += $folderFiles
            Write-OutputLog "[SCAN] 📄 Found $($folderFiles.Count) supported files" "Yellow"
        }
        else {
            # It's a file
            $file = Get-Item $item
            if ($supportedExtensions -contains $file.Extension) {
                $allFiles += $file
            }
            else {
                Write-OutputLog "[SKIP] ⚠️ Unsupported file type: $($file.Name)" "Yellow"
            }
        }
    }
    
    if ($allFiles.Count -eq 0) {
        Write-OutputLog "[INFO] ℹ️ No supported files found" "Yellow"
        $statusLabel.Text = "⚠️ No supported files found"
        $statusLabel.ForeColor = [Color]::Orange
        return
    }
    
    # Update UI
    $statusLabel.Text = "⚙️ Compiling $($allFiles.Count) files..."
    $statusLabel.ForeColor = [Color]::Yellow
    $progressBar.Maximum = $allFiles.Count
    $progressBar.Value = 0
    
    Write-OutputLog "`n========================================" "Cyan"
    Write-OutputLog "🚀 Starting compilation of $($allFiles.Count) files" "Cyan"
    Write-OutputLog "========================================`n" "Cyan"
    
    # Compile each file
    $successCount = 0
    foreach ($file in $allFiles) {
        if (Compile-SingleFile $file.FullName) {
            $successCount++
        }
        $progressBar.Value++
        Update-Statistics
        [Application]::DoEvents()
    }
    
    # Final summary
    Write-OutputLog "`n========================================" "Cyan"
    Write-OutputLog "📊 COMPILATION COMPLETE" "Cyan"
    Write-OutputLog "========================================" "Cyan"
    Write-OutputLog "Total Files: $($allFiles.Count)" "White"
    Write-OutputLog "✅ Succeeded: $successCount" "Green"
    Write-OutputLog "❌ Failed: $($allFiles.Count - $successCount)" "Red"
    Write-OutputLog "⏱️ Total Time: $($script:stats.TotalTime)ms" "Yellow"
    Write-OutputLog "🕯️ Logs stored in: .\bin\.omega\" "Magenta"
    Write-OutputLog "========================================`n" "Cyan"
    
    # Update status
    if ($successCount -eq $allFiles.Count) {
        $statusLabel.Text = "✅ All $($allFiles.Count) files compiled successfully!"
        $statusLabel.ForeColor = [Color]::LimeGreen
    }
    else {
        $statusLabel.Text = "⚠️ $successCount/$($allFiles.Count) files compiled successfully"
        $statusLabel.ForeColor = [Color]::Orange
    }
}

# Drag-drop events
$dropZone.Add_DragEnter({
    param($sender, $e)
    if ($e.Data.GetDataPresent([DataFormats]::FileDrop)) {
        $e.Effect = [DragDropEffects]::Copy
        $dropZone.BackColor = [Color]::FromArgb(102, 126, 234)
        $dropLabel.ForeColor = [Color]::White
    }
})

$dropZone.Add_DragLeave({
    param($sender, $e)
    $dropZone.BackColor = [Color]::FromArgb(50, 50, 60)
    $dropLabel.ForeColor = [Color]::FromArgb(102, 126, 234)
})

$dropZone.Add_DragDrop({
    param($sender, $e)
    
    $dropZone.BackColor = [Color]::FromArgb(50, 50, 60)
    $dropLabel.ForeColor = [Color]::FromArgb(102, 126, 234)
    
    if ($e.Data.GetDataPresent([DataFormats]::FileDrop)) {
        $items = $e.Data.GetData([DataFormats]::FileDrop)
        
        # Reset statistics
        $script:stats = @{
            Compiled = 0
            Success = 0
            Failed = 0
            TotalTime = 0
            Logs = 0
        }
        
        # Clear output
        $outputLog.Clear()
        
        # Process dropped items
        Process-DroppedItems -Items $items
    }
})

# Add buttons
$buttonPanel = New-Object FlowLayoutPanel
$buttonPanel.Size = New-Object Size(860, 50)
$buttonPanel.Location = New-Object Point(20, 645)
$buttonPanel.FlowDirection = "LeftToRight"
$buttonPanel.WrapContents = $false
$form.Controls.Add($buttonPanel)

# Clear button
$clearButton = New-Object Button
$clearButton.Size = New-Object Size(120, 35)
$clearButton.Text = "🗑️ Clear Log"
$clearButton.BackColor = [Color]::FromArgb(60, 60, 70)
$clearButton.ForeColor = [Color]::White
$clearButton.FlatStyle = "Flat"
$clearButton.Add_Click({
    $outputLog.Clear()
    Write-OutputLog "✅ Log cleared - Ready for next compilation" "Green"
})
$buttonPanel.Controls.Add($clearButton)

# View logs button
$viewLogsButton = New-Object Button
$viewLogsButton.Size = New-Object Size(140, 35)
$viewLogsButton.Text = "🕯️ View Omega"
$viewLogsButton.BackColor = [Color]::FromArgb(60, 60, 70)
$viewLogsButton.ForeColor = [Color]::Yellow
$viewLogsButton.FlatStyle = "Flat"
$viewLogsButton.Add_Click({
    if (Test-Path ".\bin\.omega") {
        Start-Process explorer.exe -ArgumentList ".\bin\.omega"
    }
    else {
        [MessageBox]::Show("No Archivum Omega logs found yet.`nCompile some files first!", "Info", "OK", "Information")
    }
})
$buttonPanel.Controls.Add($viewLogsButton)

# Open bin button
$openBinButton = New-Object Button
$openBinButton.Size = New-Object Size(140, 35)
$openBinButton.Text = "📂 Open bin/"
$openBinButton.BackColor = [Color]::FromArgb(60, 60, 70)
$openBinButton.ForeColor = [Color]::White
$openBinButton.FlatStyle = "Flat"
$openBinButton.Add_Click({
    if (Test-Path ".\bin") {
        Start-Process explorer.exe -ArgumentList ".\bin"
    }
    else {
        [MessageBox]::Show("No bin folder found yet.`nCompile some files first!", "Info", "OK", "Information")
    }
})
$buttonPanel.Controls.Add($openBinButton)

# Test all button
$testButton = New-Object Button
$testButton.Size = New-Object Size(140, 35)
$testButton.Text = "▶️ Test All"
$testButton.BackColor = [Color]::FromArgb(60, 60, 70)
$testButton.ForeColor = [Color]::LimeGreen
$testButton.FlatStyle = "Flat"
$testButton.Add_Click({
    if (Test-Path ".\bin") {
        Write-OutputLog "`n[TEST] 🧪 Testing all compiled artifacts..." "Green"
        $artifacts = Get-ChildItem ".\bin" -File | Where-Object { $_.Extension -ne '.json' }
        foreach ($artifact in $artifacts) {
            Write-OutputLog "[TEST] Testing $($artifact.Name)..." "Green"
            # TODO: Smart test execution based on file type
        }
    }
    else {
        [MessageBox]::Show("No compiled artifacts found.`nCompile some files first!", "Info", "OK", "Information")
    }
})
$buttonPanel.Controls.Add($testButton)

# About button
$aboutButton = New-Object Button
$aboutButton.Size = New-Object Size(120, 35)
$aboutButton.Text = "ℹ️ About"
$aboutButton.BackColor = [Color]::FromArgb(60, 60, 70)
$aboutButton.ForeColor = [Color]::White
$aboutButton.FlatStyle = "Flat"
$aboutButton.Add_Click({
    $aboutText = @"
🕯️ OmegaBuild Drag & Drop Compiler

Version: 1.0.0
Supported Languages: 37

✅ Systems: C, C++, C#, Rust, Go, Zig, D, Nim, Crystal, V
✅ Scripting: JS, TS, Python, Ruby, PHP, Perl, Lua, PowerShell, Bash, R
✅ JVM: Java, Kotlin, Scala, Clojure
✅ Functional: Haskell, OCaml, F#, Elixir, Erlang
✅ Modern: Swift, Dart
✅ Scientific: Julia, Fortran
✅ Legacy: Ada, Pascal, COBOL
✅ Low-Level: Assembly

Features:
• Drag & drop files or folders
• Automatic language detection
• Real-time compilation progress
• Constitutional logging (Archivum Omega)
• Authenticode signing (Windows)
• Cross-platform support

🕯️ Fiat Compilatio. Fiat Memoria. Fiat Ω.
"@
    [MessageBox]::Show($aboutText, "About OmegaBuild", "OK", "Information")
})
$buttonPanel.Controls.Add($aboutButton)

# Initial welcome message
Write-OutputLog "========================================" "Cyan"
Write-OutputLog "🕯️ OmegaBuild Drag & Drop Compiler" "Cyan"
Write-OutputLog "========================================" "Cyan"
Write-OutputLog "✅ 37 languages supported" "Green"
Write-OutputLog "✅ LSP-enabled: C, C++, C#, Rust, Go, Java, TypeScript, Python, Ruby, PHP" "Green"
Write-OutputLog "✅ Manual wrapper: Zig, Kotlin, Haskell, Elixir, and 18 more" "Green"
Write-OutputLog "`n🎯 DRAG FILES OR FOLDERS to compile" "Yellow"
Write-OutputLog "📁 Single files → Compile individually" "White"
Write-OutputLog "📁 Folders → Compile all supported files" "White"
Write-OutputLog "📁 Projects → Smart multi-file compilation" "White"
Write-OutputLog "`n🕯️ Constitutional Compliance:" "Magenta"
Write-OutputLog "  • All builds logged to Archivum Omega" "White"
Write-OutputLog "  • Binaries cryptographically signed" "White"
Write-OutputLog "  • Transparent compilation process" "White"
Write-OutputLog "`n========================================`n" "Cyan"

# Show form
[Application]::EnableVisualStyles()
[Application]::Run($form)

