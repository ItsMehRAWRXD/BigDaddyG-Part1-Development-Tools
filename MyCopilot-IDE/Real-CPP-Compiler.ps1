param(
    [Parameter(Mandatory=$true)]
    [string]$SourceFile,
    
    [string]$OutputFile = "output.exe"
)

Write-Host "[REAL C++ COMPILER]" -ForegroundColor Green
Write-Host "Compiling: $SourceFile" -ForegroundColor Yellow

# Check for various C++ compilers
$compilers = @()

# Check for Visual Studio Build Tools
$vsPaths = @(
    "${env:ProgramFiles(x86)}\Microsoft Visual Studio\2019\BuildTools\VC\Tools\MSVC\*\bin\Hostx64\x64\cl.exe",
    "${env:ProgramFiles(x86)}\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\*\bin\Hostx64\x64\cl.exe",
    "${env:ProgramFiles}\Microsoft Visual Studio\2022\Community\VC\Tools\MSVC\*\bin\Hostx64\x64\cl.exe",
    "${env:ProgramFiles}\Microsoft Visual Studio\2022\Professional\VC\Tools\MSVC\*\bin\Hostx64\x64\cl.exe",
    "${env:ProgramFiles}\Microsoft Visual Studio\2022\Enterprise\VC\Tools\MSVC\*\bin\Hostx64\x64\cl.exe"
)

foreach($path in $vsPaths) {
    $clExe = Get-ChildItem $path -ErrorAction SilentlyContinue | Select-Object -First 1
    if($clExe) {
        $compilers += @{
            Name = "Visual Studio"
            Path = $clExe.FullName
            Type = "cl"
        }
    }
}

# Check for MinGW
$mingwPaths = @(
    "${env:ProgramFiles}\mingw64\bin\g++.exe",
    "${env:ProgramFiles(x86)}\mingw64\bin\g++.exe",
    "${env:ProgramFiles}\mingw-w64\*\mingw64\bin\g++.exe",
    "${env:ProgramFiles}\mingw\bin\g++.exe",
    "${env:ProgramFiles(x86)}\mingw\bin\g++.exe",
    "C:\mingw64\bin\g++.exe",
    "C:\mingw\bin\g++.exe"
)

foreach($path in $mingwPaths) {
    $gppExe = Get-ChildItem $path -ErrorAction SilentlyContinue | Select-Object -First 1
    if($gppExe) {
        $compilers += @{
            Name = "MinGW"
            Path = $gppExe.FullName
            Type = "g++"
        }
    }
}

# Check for TDM-GCC
$tdmPaths = @(
    "${env:ProgramFiles}\TDM-GCC-64\bin\g++.exe",
    "${env:ProgramFiles(x86)}\TDM-GCC-64\bin\g++.exe"
)

foreach($path in $tdmPaths) {
    $gppExe = Get-ChildItem $path -ErrorAction SilentlyContinue | Select-Object -First 1
    if($gppExe) {
        $compilers += @{
            Name = "TDM-GCC"
            Path = $gppExe.FullName
            Type = "g++"
        }
    }
}

# Check for Clang
$clangPaths = @(
    "${env:ProgramFiles}\LLVM\bin\clang++.exe",
    "${env:ProgramFiles(x86)}\LLVM\bin\clang++.exe",
    "C:\LLVM\bin\clang++.exe"
)

foreach($path in $clangPaths) {
    $clangExe = Get-ChildItem $path -ErrorAction SilentlyContinue | Select-Object -First 1
    if($clangExe) {
        $compilers += @{
            Name = "Clang"
            Path = $clangExe.FullName
            Type = "clang++"
        }
    }
}

# Check PATH for g++ and clang++
try {
    $gppPath = Get-Command g++ -ErrorAction SilentlyContinue
    if($gppPath) {
        $compilers += @{
            Name = "g++ (PATH)"
            Path = $gppPath.Source
            Type = "g++"
        }
    }
} catch {}

try {
    $clangPath = Get-Command clang++ -ErrorAction SilentlyContinue
    if($clangPath) {
        $compilers += @{
            Name = "clang++ (PATH)"
            Path = $clangPath.Source
            Type = "clang++"
        }
    }
} catch {}

if($compilers.Count -eq 0) {
    Write-Host "❌ No C++ compilers found!" -ForegroundColor Red
    Write-Host "Please install one of the following:" -ForegroundColor Yellow
    Write-Host "  - Visual Studio Build Tools" -ForegroundColor White
    Write-Host "  - MinGW-w64" -ForegroundColor White
    Write-Host "  - TDM-GCC" -ForegroundColor White
    exit 1
}

$compiler = $compilers[0]
Write-Host "✅ Found compiler: $($compiler.Name)" -ForegroundColor Green
Write-Host "   Path: $($compiler.Path)" -ForegroundColor Cyan

# Set up environment for Visual Studio
if($compiler.Type -eq "cl") {
    Write-Host "🔧 Setting up Visual Studio environment..." -ForegroundColor Yellow
    
    # Find vcvarsall.bat
    $vcvarsPaths = @(
        "${env:ProgramFiles(x86)}\Microsoft Visual Studio\2019\BuildTools\VC\Auxiliary\Build\vcvarsall.bat",
        "${env:ProgramFiles(x86)}\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvarsall.bat",
        "${env:ProgramFiles}\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvarsall.bat",
        "${env:ProgramFiles}\Microsoft Visual Studio\2022\Professional\VC\Auxiliary\Build\vcvarsall.bat",
        "${env:ProgramFiles}\Microsoft Visual Studio\2022\Enterprise\VC\Auxiliary\Build\vcvarsall.bat"
    )
    
    $vcvarsPath = $null
    foreach($path in $vcvarsPaths) {
        if(Test-Path $path) {
            $vcvarsPath = $path
            break
        }
    }
    
    if($vcvarsPath) {
        Write-Host "   Using: $vcvarsPath" -ForegroundColor Cyan
        
        # Create a batch file to set up environment and compile
        $batchContent = @"
@echo off
call "$vcvarsPath" x64
cl /EHsc /Fe:"$OutputFile" "$SourceFile" opengl32.lib user32.lib gdi32.lib dwmapi.lib wininet.lib
"@
        
        $batchFile = "compile.bat"
        $batchContent | Out-File -FilePath $batchFile -Encoding ASCII
        
        Write-Host "🚀 Compiling with Visual Studio..." -ForegroundColor Yellow
        & cmd.exe /c $batchFile
        
        if(Test-Path $OutputFile) {
            Write-Host "✅ Compilation successful!" -ForegroundColor Green
            Remove-Item $batchFile -ErrorAction SilentlyContinue
            exit 0
        }
    }
}

# Compile with g++ or clang++
if($compiler.Type -eq "g++" -or $compiler.Type -eq "clang++") {
    Write-Host "🚀 Compiling with $($compiler.Type)..." -ForegroundColor Yellow
    
    $compileCmd = "`"$($compiler.Path)`" -std=c++17 -O2 -o `"$OutputFile`" `"$SourceFile`" -lopengl32 -luser32 -lgdi32 -ldwmapi -lwininet"
    
    try {
        Invoke-Expression $compileCmd
        
        if(Test-Path $OutputFile) {
            Write-Host "✅ Compilation successful!" -ForegroundColor Green
            exit 0
        }
    } catch {
        Write-Host "❌ Compilation failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "❌ Compilation failed!" -ForegroundColor Red
exit 1
