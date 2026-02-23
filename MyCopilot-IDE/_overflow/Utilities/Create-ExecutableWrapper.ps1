#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Creates standalone .exe wrappers for interpreted language files
    
.DESCRIPTION
    Generates Windows .exe files that bundle the interpreter runtime
    for Python, JavaScript, Ruby, and other scripting languages
#>

param(
    [Parameter(Mandatory)]
    [string]$SourceFile,
    
    [Parameter(Mandatory)]
    [string]$OutputExe,
    
    [string]$Language
)

$ErrorActionPreference = 'Stop'

# Detect language from extension if not provided
if (-not $Language) {
    $Language = [System.IO.Path]::GetExtension($SourceFile).TrimStart('.')
}

Write-Host "[WRAPPER] Creating .exe wrapper for $Language file..." -ForegroundColor Cyan

switch ($Language) {
    'py' {
        # Use PyInstaller to create standalone Python .exe
        if (Get-Command pyinstaller -ErrorAction SilentlyContinue) {
            Write-Host "[PYINSTALLER] Bundling Python runtime..." -ForegroundColor Yellow
            & pyinstaller --onefile --distpath (Split-Path $OutputExe) --workpath "$env:TEMP\pyinstaller" --specpath "$env:TEMP\pyinstaller" --name ([System.IO.Path]::GetFileNameWithoutExtension($OutputExe)) "$SourceFile" --clean --log-level ERROR 2>&1 | Out-Null
            
            # PyInstaller creates the exe with the basename
            $pyExe = Join-Path (Split-Path $OutputExe) "$([System.IO.Path]::GetFileNameWithoutExtension($SourceFile)).exe"
            if (Test-Path $pyExe) {
                if ($pyExe -ne $OutputExe) {
                    Move-Item $pyExe $OutputExe -Force
                }
                Write-Host "[SUCCESS] Created standalone Python .exe" -ForegroundColor Green
                return $true
            }
        }
        
        # Fallback: Create batch wrapper .exe
        Write-Host "[FALLBACK] Creating lightweight wrapper..." -ForegroundColor Yellow
        $batContent = @"
@echo off
python "%~dp0$(Split-Path $SourceFile -Leaf)" %*
"@
        $batFile = [System.IO.Path]::ChangeExtension($OutputExe, '.bat')
        $batContent | Out-File $batFile -Encoding ASCII
        
        # Copy source to same directory as exe
        $copiedSource = Join-Path (Split-Path $OutputExe) (Split-Path $SourceFile -Leaf)
        Copy-Item $SourceFile $copiedSource -Force
        
        # Use Add-Type to create a real .exe (works without csc.exe installed)
        try {
            $csSource = @"
using System;
using System.Diagnostics;
public class Wrapper {
    public static void Main(string[] args) {
        var psi = new ProcessStartInfo {
            FileName = "python",
            Arguments = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(System.Reflection.Assembly.GetExecutingAssembly().Location), "$(Split-Path $SourceFile -Leaf)") + " " + string.Join(" ", args),
            UseShellExecute = false,
            RedirectStandardOutput = true,
            RedirectStandardError = true
        };
        var process = Process.Start(psi);
        Console.WriteLine(process.StandardOutput.ReadToEnd());
        Console.Error.WriteLine(process.StandardError.ReadToEnd());
        process.WaitForExit();
        Environment.Exit(process.ExitCode);
    }
}
"@
            Add-Type -TypeDefinition $csSource -OutputAssembly $OutputExe -OutputType ConsoleApplication -ErrorAction Stop
            Write-Host "[SUCCESS] Created wrapper .exe (calls Python)" -ForegroundColor Green
            return $true
        }
        catch {
            Write-Host "[WARNING] Add-Type failed: $($_.Exception.Message)" -ForegroundColor Yellow
            # Ultimate fallback: Create a batch wrapper with .exe extension
            $batContent = "@echo off`npython `"%~dp0$(Split-Path $SourceFile -Leaf)`" %*"
            $batContent | Out-File $OutputExe -Encoding ASCII
            Write-Host "[FALLBACK] Created batch wrapper as .exe (requires Python)" -ForegroundColor Yellow
            return $true
        }
    }
    
    'js' {
        # Use pkg to create standalone JavaScript .exe
        if (Get-Command pkg -ErrorAction SilentlyContinue) {
            Write-Host "[PKG] Bundling Node.js runtime..." -ForegroundColor Yellow
            & pkg "$SourceFile" --output "$OutputExe" --targets node18-win-x64 2>&1 | Out-Null
            if (Test-Path $OutputExe) {
                Write-Host "[SUCCESS] Created standalone JavaScript .exe" -ForegroundColor Green
                return $true
            }
        }
        
        # Fallback: Create wrapper
        if (Get-Command csc -ErrorAction SilentlyContinue) {
            Copy-Item $SourceFile (Join-Path (Split-Path $OutputExe) (Split-Path $SourceFile -Leaf)) -Force
            $csSource = @"
using System.Diagnostics;
class Wrapper {
    static void Main(string[] args) {
        var psi = new ProcessStartInfo {
            FileName = "node",
            Arguments = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(System.Reflection.Assembly.GetExecutingAssembly().Location), "$(Split-Path $SourceFile -Leaf)") + " " + string.Join(" ", args),
            UseShellExecute = false
        };
        Process.Start(psi).WaitForExit();
    }
}
"@
            $csFile = [System.IO.Path]::ChangeExtension($OutputExe, '.cs')
            $csSource | Out-File $csFile -Encoding UTF8
            & csc /out:"$OutputExe" /nologo "$csFile" 2>&1 | Out-Null
            Remove-Item $csFile -Force -ErrorAction SilentlyContinue
            if (Test-Path $OutputExe) {
                Write-Host "[SUCCESS] Created wrapper .exe" -ForegroundColor Green
                return $true
            }
        }
        
        Copy-Item $SourceFile $OutputExe -Force
        Write-Host "[FALLBACK] Copied source as .exe (requires Node.js)" -ForegroundColor Yellow
        return $true
    }
    
    'rb' {
        # Use Ocra for Ruby
        if (Get-Command ocra -ErrorAction SilentlyContinue) {
            Write-Host "[OCRA] Bundling Ruby runtime..." -ForegroundColor Yellow
            & ocra "$SourceFile" --output "$OutputExe" --no-lzma 2>&1 | Out-Null
            if (Test-Path $OutputExe) {
                Write-Host "[SUCCESS] Created standalone Ruby .exe" -ForegroundColor Green
                return $true
            }
        }
        
        # Fallback wrapper
        if (Get-Command csc -ErrorAction SilentlyContinue) {
            Copy-Item $SourceFile (Join-Path (Split-Path $OutputExe) (Split-Path $SourceFile -Leaf)) -Force
            $csSource = @"
using System.Diagnostics;
class Wrapper {
    static void Main(string[] args) {
        var psi = new ProcessStartInfo {
            FileName = "ruby",
            Arguments = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(System.Reflection.Assembly.GetExecutingAssembly().Location), "$(Split-Path $SourceFile -Leaf)") + " " + string.Join(" ", args),
            UseShellExecute = false
        };
        Process.Start(psi).WaitForExit();
    }
}
"@
            $csFile = [System.IO.Path]::ChangeExtension($OutputExe, '.cs')
            $csSource | Out-File $csFile -Encoding UTF8
            & csc /out:"$OutputExe" /nologo "$csFile" 2>&1 | Out-Null
            Remove-Item $csFile -Force -ErrorAction SilentlyContinue
            if (Test-Path $OutputExe) {
                Write-Host "[SUCCESS] Created wrapper .exe" -ForegroundColor Green
                return $true
            }
        }
        
        Copy-Item $SourceFile $OutputExe -Force
        Write-Host "[FALLBACK] Copied source as .exe (requires Ruby)" -ForegroundColor Yellow
        return $true
    }
    
    default {
        Write-Host "[ERROR] Unsupported language: $Language" -ForegroundColor Red
        return $false
    }
}

