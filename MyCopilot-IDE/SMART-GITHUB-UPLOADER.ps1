#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Smart GitHub Uploader - Automatically splits large repos into 100MB parts
    
.DESCRIPTION
    Handles repositories of any size by:
    - Checking total size after .gitignore
    - If < 100MB: Upload as single repo
    - If > 100MB: Split into parts (Part-1-of-N, Part-2-of-N, etc.)
    - Creates index repo with assembly instructions
    
.PARAMETER SourcePath
    Path to the project directory to upload
    
.PARAMETER RepoName
    Name for the GitHub repository
    
.PARAMETER MaxPartSize
    Maximum size per part in MB (default: 90MB to stay under 100MB)
#>

param(
    [Parameter(Mandatory=$true)]
    [string]$SourcePath,
    
    [Parameter(Mandatory=$true)]
    [string]$RepoName,
    
    [int]$MaxPartSize = 90
)

$ErrorActionPreference = 'Stop'

# Use Visual Studio Git
$env:Path = "D:\Microsoft Visual Studio 2022\Common7\IDE\CommonExtensions\Microsoft\TeamFoundation\Team Explorer\Git\cmd;$env:Path"

Write-Host "╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║         🚀 SMART GITHUB UPLOADER - AUTO-SPLIT LARGE REPOS 🚀     ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Step 1: Validate source path
if (-not (Test-Path $SourcePath)) {
    Write-Host "❌ Error: Source path not found: $SourcePath" -ForegroundColor Red
    exit 1
}

Write-Host "📂 Source: $SourcePath" -ForegroundColor White
Write-Host "📦 Repo Name: $RepoName" -ForegroundColor White

cd $SourcePath

# Step 2: Create/update .gitignore
Write-Host "`n📝 Creating smart .gitignore..." -ForegroundColor Yellow

$gitignoreContent = @"
# Dependencies
node_modules/
package-lock.json

# Build outputs
dist/
build/
out/
*.exe
*.dll
*.asar
*.pak
*.bin
*.dat

# Caches
cache/
.cache/
**/Cache/

# Logs and temps
logs/
*.log
temp/
tmp/

# Backups
backups/
backup-*/
*-backup/

# IDE settings
.vscode/
.idea/

# OS files
.DS_Store
Thumbs.db
desktop.ini

# Environment
.env
.env.local
"@

$gitignoreContent | Out-File .gitignore -Encoding UTF8
Write-Host "✅ .gitignore created!" -ForegroundColor Green

# Step 3: Calculate size after .gitignore
Write-Host "`n📊 Calculating upload size..." -ForegroundColor Yellow

# Initialize git temporarily to see what would be added
if (Test-Path ".git") {
    Remove-Item ".git" -Recurse -Force
}
git init | Out-Null
git add . 2>&1 | Out-Null

# Get list of files that would be committed
$filesToUpload = git ls-files
$totalFiles = ($filesToUpload | Measure-Object).Count

# Calculate total size
$totalSize = 0
$filesWithSizes = @()

foreach ($file in $filesToUpload) {
    if (Test-Path $file) {
        $fileInfo = Get-Item $file
        $size = $fileInfo.Length
        $totalSize += $size
        
        $filesWithSizes += [PSCustomObject]@{
            Path = $file
            Size = $size
            SizeMB = [math]::Round($size / 1MB, 2)
        }
    }
}

$totalSizeMB = [math]::Round($totalSize / 1MB, 2)

Write-Host "   Files: $totalFiles" -ForegroundColor White
Write-Host "   Size: $totalSizeMB MB" -ForegroundColor White

# Step 4: Decide upload strategy
if ($totalSizeMB -le $MaxPartSize) {
    # Single upload
    Write-Host "`n✅ Size is OK ($totalSizeMB MB < $MaxPartSize MB)" -ForegroundColor Green
    Write-Host "📤 Uploading as single repository..." -ForegroundColor Yellow
    
    git commit -m "🚀 $RepoName - Complete Source Code" | Out-Null
    
    gh repo create "ItsMehRAWRXD/$RepoName" --public --description "Part of the BigDaddyG IDE ecosystem" --source=.
    
    git push -u origin master
    
    Write-Host "`n✅ UPLOAD COMPLETE!" -ForegroundColor Green
    Write-Host "🔗 https://github.com/ItsMehRAWRXD/$RepoName" -ForegroundColor Cyan
    
} else {
    # Multi-part upload
    $numParts = [Math]::Ceiling($totalSizeMB / $MaxPartSize)
    
    Write-Host "`n⚠️  Size exceeds limit ($totalSizeMB MB > $MaxPartSize MB)" -ForegroundColor Yellow
    Write-Host "📦 Will split into $numParts parts" -ForegroundColor White
    
    # Sort files by size (largest first for even distribution)
    $sortedFiles = $filesWithSizes | Sort-Object Size -Descending
    
    # Create parts
    $parts = @{}
    for ($i = 1; $i -le $numParts; $i++) {
        $parts[$i] = @{
            Files = @()
            Size = 0
        }
    }
    
    # Distribute files to parts (round-robin to balance sizes)
    $currentPart = 1
    foreach ($file in $sortedFiles) {
        $parts[$currentPart].Files += $file.Path
        $parts[$currentPart].Size += $file.Size
        
        $currentPart++
        if ($currentPart > $numParts) {
            $currentPart = 1
        }
    }
    
    # Create temporary directory for parts
    $tempRoot = Join-Path $env:TEMP "github-upload-parts"
    if (Test-Path $tempRoot) {
        Remove-Item $tempRoot -Recurse -Force
    }
    New-Item -ItemType Directory -Path $tempRoot | Out-Null
    
    # Upload each part
    for ($partNum = 1; $partNum -le $numParts; $partNum++) {
        $partName = "$RepoName-Part-$partNum-of-$numParts"
        $partDir = Join-Path $tempRoot $partName
        New-Item -ItemType Directory -Path $partDir | Out-Null
        
        $partSizeMB = [math]::Round($parts[$partNum].Size / 1MB, 2)
        $partFileCount = $parts[$partNum].Files.Count
        
        Write-Host "`n📦 Part $partNum/$numParts:" -ForegroundColor Cyan
        Write-Host "   Files: $partFileCount" -ForegroundColor White
        Write-Host "   Size: $partSizeMB MB" -ForegroundColor White
        
        # Copy files to part directory
        foreach ($file in $parts[$partNum].Files) {
            $dest = Join-Path $partDir $file
            $destDir = Split-Path $dest -Parent
            
            if (-not (Test-Path $destDir)) {
                New-Item -ItemType Directory -Path $destDir -Force | Out-Null
            }
            
            Copy-Item $file -Destination $dest -Force
        }
        
        # Create README for part
        $partReadme = @"
# $partName

**This is Part $partNum of $numParts**

## 🔗 Complete Project: $RepoName

This repository contains part $partNum of the complete $RepoName project.

### 📦 All Parts:
"@
        for ($i = 1; $i -le $numParts; $i++) {
            $partReadme += "`n- Part $i/$numParts : https://github.com/ItsMehRAWRXD/$RepoName-Part-$i-of-$numParts"
        }
        
        $partReadme += @"


### 📋 Reassembly Instructions:

``````bash
# Clone all parts
$(for ($i = 1; $i -le $numParts; $i++) {
    "git clone https://github.com/ItsMehRAWRXD/$RepoName-Part-$i-of-$numParts.git"
})

# Merge all parts into one directory
mkdir $RepoName-Complete
$(for ($i = 1; $i -le $numParts; $i++) {
    "cp -r $RepoName-Part-$i-of-$numParts/* $RepoName-Complete/"
})

# Done! All files reassembled
cd $RepoName-Complete
``````

### 📊 Part Statistics:
- Files in this part: $partFileCount
- Size of this part: $partSizeMB MB
- Total project size: $totalSizeMB MB
- Total project files: $totalFiles

---

*Part of the BigDaddyG IDE ecosystem*
"@
        
        $partReadme | Out-File (Join-Path $partDir "README.md") -Encoding UTF8
        
        # Initialize git and upload part
        cd $partDir
        git init | Out-Null
        git add . | Out-Null
        git commit -m "🚀 $RepoName - Part $partNum of $numParts" | Out-Null
        
        Write-Host "   Creating GitHub repo..." -ForegroundColor Gray
        gh repo create "ItsMehRAWRXD/$partName" --public --description "Part $partNum of $numParts for $RepoName" --source=. | Out-Null
        
        Write-Host "   Pushing to GitHub..." -ForegroundColor Gray
        git push -u origin master 2>&1 | Out-Null
        
        Write-Host "   ✅ Part $partNum uploaded!" -ForegroundColor Green
    }
    
    # Create index repository with assembly instructions
    $indexDir = Join-Path $tempRoot "$RepoName-Index"
    New-Item -ItemType Directory -Path $indexDir | Out-Null
    
    $indexReadme = @"
# $RepoName - Assembly Required

## 🎯 This Project is Split into $numParts Parts

**Total Size:** $totalSizeMB MB  
**Total Files:** $totalFiles

GitHub has a 100MB file size limit, so this project is distributed across multiple repositories.

---

## 📦 All Parts:

"@
    for ($i = 1; $i -le $numParts; $i++) {
        $partSizeMB = [math]::Round($parts[$i].Size / 1MB, 2)
        $indexReadme += "- **Part $i/$numParts** : https://github.com/ItsMehRAWRXD/$RepoName-Part-$i-of-$numParts ($partSizeMB MB)`n"
    }
    
    $indexReadme += @"

---

## 🔧 Reassembly Instructions

### Automatic (Recommended):

``````bash
# Download and run this script:
curl -O https://raw.githubusercontent.com/ItsMehRAWRXD/$RepoName-Index/master/assemble.sh
bash assemble.sh
``````

### Manual:

``````bash
# 1. Clone all parts
$(for ($i = 1; $i -le $numParts; $i++) {
    "git clone https://github.com/ItsMehRAWRXD/$RepoName-Part-$i-of-$numParts.git"
})

# 2. Create target directory
mkdir $RepoName-Complete

# 3. Copy all files from all parts
$(for ($i = 1; $i -le $numParts; $i++) {
    "cp -r $RepoName-Part-$i-of-$numParts/* $RepoName-Complete/"
})

# 4. Navigate to complete project
cd $RepoName-Complete

# 5. Install dependencies (if applicable)
npm install  # or pip install -r requirements.txt, etc.
``````

---

## 📊 Project Statistics

| Metric | Value |
|--------|-------|
| Total Parts | $numParts |
| Total Files | $totalFiles |
| Total Size | $totalSizeMB MB |
| Largest Part | $([math]::Round(($parts.Values | ForEach-Object {$_.Size} | Measure-Object -Maximum).Maximum / 1MB, 2)) MB |
| Smallest Part | $([math]::Round(($parts.Values | ForEach-Object {$_.Size} | Measure-Object -Minimum).Minimum / 1MB, 2)) MB |

---

## 🎯 What This Project Contains

[Add project description here]

---

*Part of the BigDaddyG IDE ecosystem*
"@
    
    $indexReadme | Out-File (Join-Path $indexDir "README.md") -Encoding UTF8
    
    # Create assembly script
    $assemblyScript = @"
#!/bin/bash
# Auto-assembly script for $RepoName

echo "╔═══════════════════════════════════════════════════════════════════╗"
echo "║         ASSEMBLING $RepoName FROM $numParts PARTS                 ║"
echo "╚═══════════════════════════════════════════════════════════════════╝"
echo ""

"@
    for ($i = 1; $i -le $numParts; $i++) {
        $assemblyScript += @"
echo "📥 Cloning Part $i/$numParts..."
git clone https://github.com/ItsMehRAWRXD/$RepoName-Part-$i-of-$numParts.git

"@
    }
    
    $assemblyScript += @"

echo ""
echo "🔧 Assembling all parts..."
mkdir $RepoName-Complete

"@
    for ($i = 1; $i -le $numParts; $i++) {
        $assemblyScript += "cp -r $RepoName-Part-$i-of-$numParts/* $RepoName-Complete/`n"
    }
    
    $assemblyScript += @"

echo ""
echo "✅ Assembly complete!"
echo "📂 Complete project: ./$RepoName-Complete"
echo ""
echo "🚀 Next steps:"
echo "   cd $RepoName-Complete"
echo "   # Install dependencies and run!"
"@
    
    $assemblyScript | Out-File (Join-Path $indexDir "assemble.sh") -Encoding UTF8
    
    # Upload index repo
    cd $indexDir
    git init | Out-Null
    git add . | Out-Null
    git commit -m "📋 $RepoName - Assembly Index and Instructions" | Out-Null
    
    Write-Host "`n📋 Creating index repository..." -ForegroundColor Yellow
    gh repo create "ItsMehRAWRXD/$RepoName-Index" --public --description "Assembly instructions for $RepoName ($numParts parts)" --source=. | Out-Null
    git push -u origin master 2>&1 | Out-Null
    
    Write-Host "`n✅ ALL UPLOADS COMPLETE!" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "📊 Upload Summary:" -ForegroundColor Yellow
    Write-Host "   Parts Created: $numParts" -ForegroundColor White
    Write-Host "   Total Size: $totalSizeMB MB" -ForegroundColor White
    Write-Host "   Total Files: $totalFiles" -ForegroundColor White
    Write-Host "`n🔗 Index Repository:" -ForegroundColor Cyan
    Write-Host "   https://github.com/ItsMehRAWRXD/$RepoName-Index" -ForegroundColor White
    Write-Host "`n📦 Part Repositories:" -ForegroundColor Cyan
    for ($i = 1; $i -le $numParts; $i++) {
        Write-Host "   Part $i: https://github.com/ItsMehRAWRXD/$RepoName-Part-$i-of-$numParts" -ForegroundColor White
    }
    Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
}

# Cleanup
cd $SourcePath
Write-Host "`n🧹 Cleaning up temporary files..." -ForegroundColor Yellow
if (Test-Path $tempRoot) {
    Remove-Item $tempRoot -Recurse -Force
}
Write-Host "✅ Done!" -ForegroundColor Green

Write-Host "`n🎉 Upload complete! Your project is now on GitHub!" -ForegroundColor Green

