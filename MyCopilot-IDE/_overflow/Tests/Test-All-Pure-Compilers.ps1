# Test-All-Pure-Compilers.ps1
# Comprehensive testing script for all Pure PowerShell compilers

param(
    [switch]$StopOnError = $false
)

$ErrorActionPreference = 'Continue'
$ProgressPreference = 'Continue'

# Test programs for each language
$TestPrograms = @{
    'Ada' = @{
        Extension = '.adb'
        Code = @'
with Ada.Text_IO;
procedure Hello is
begin
   Ada.Text_IO.Put_Line("Hello from Ada!");
end Hello;
'@
    }
    'Clojure' = @{
        Extension = '.clj'
        Code = @'
(println "Hello from Clojure!")
'@
    }
    'COBOL' = @{
        Extension = '.cob'
        Code = @'
       IDENTIFICATION DIVISION.
       PROGRAM-ID. HELLO.
       PROCEDURE DIVISION.
           DISPLAY "Hello from COBOL!".
           STOP RUN.
'@
    }
    'CPP' = @{
        Extension = '.cpp'
        Code = @'
#include <iostream>
int main() {
    std::cout << "Hello from C++!" << std::endl;
    return 0;
}
'@
    }
    'Crystal' = @{
        Extension = '.cr'
        Code = @'
puts "Hello from Crystal!"
'@
    }
    'D' = @{
        Extension = '.d'
        Code = @'
import std.stdio;
void main() {
    writeln("Hello from D!");
}
'@
    }
    'Dart' = @{
        Extension = '.dart'
        Code = @'
void main() {
  print('Hello from Dart!');
}
'@
    }
    'Elixir' = @{
        Extension = '.ex'
        Code = @'
IO.puts "Hello from Elixir!"
'@
    }
    'Erlang' = @{
        Extension = '.erl'
        Code = @'
-module(hello).
-export([main/0]).
main() -> io:format("Hello from Erlang!~n").
'@
    }
    'Fortran' = @{
        Extension = '.f90'
        Code = @'
program hello
  print *, "Hello from Fortran!"
end program hello
'@
    }
    'FSharp' = @{
        Extension = '.fs'
        Code = @'
printfn "Hello from F#!"
'@
    }
    'Go' = @{
        Extension = '.go'
        Code = @'
package main
import "fmt"
func main() {
    fmt.Println("Hello from Go!")
}
'@
    }
    'Haskell' = @{
        Extension = '.hs'
        Code = @'
main :: IO ()
main = putStrLn "Hello from Haskell!"
'@
    }
    'Java' = @{
        Extension = '.java'
        Code = @'
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}
'@
    }
    'JavaScript' = @{
        Extension = '.js'
        Code = @'
console.log("Hello from JavaScript!");
'@
    }
    'Julia' = @{
        Extension = '.jl'
        Code = @'
println("Hello from Julia!")
'@
    }
    'Kotlin' = @{
        Extension = '.kt'
        Code = @'
fun main() {
    println("Hello from Kotlin!")
}
'@
    }
    'Lua' = @{
        Extension = '.lua'
        Code = @'
print("Hello from Lua!")
'@
    }
    'MASM' = @{
        Extension = '.asm'
        Code = @'
.code
main proc
    ret
main endp
end
'@
    }
    'Nim' = @{
        Extension = '.nim'
        Code = @'
echo "Hello from Nim!"
'@
    }
    'OCaml' = @{
        Extension = '.ml'
        Code = @'
print_endline "Hello from OCaml!"
'@
    }
    'Pascal' = @{
        Extension = '.pas'
        Code = @'
program Hello;
begin
  writeln('Hello from Pascal!');
end.
'@
    }
    'Perl' = @{
        Extension = '.pl'
        Code = @'
print "Hello from Perl!\n";
'@
    }
    'PHP' = @{
        Extension = '.php'
        Code = @'
<?php
echo "Hello from PHP!\n";
?>
'@
    }
    'PowerShell' = @{
        Extension = '.ps1'
        Code = @'
Write-Host "Hello from PowerShell!"
'@
    }
    'Python' = @{
        Extension = '.py'
        Code = @'
print("Hello from Python!")
'@
    }
    'R' = @{
        Extension = '.r'
        Code = @'
cat("Hello from R!\n")
'@
    }
    'Ruby' = @{
        Extension = '.rb'
        Code = @'
puts "Hello from Ruby!"
'@
    }
    'Rust' = @{
        Extension = '.rs'
        Code = @'
fn main() {
    println!("Hello from Rust!");
}
'@
    }
    'Scala' = @{
        Extension = '.scala'
        Code = @'
object Hello {
  def main(args: Array[String]): Unit = {
    println("Hello from Scala!")
  }
}
'@
    }
    'Swift' = @{
        Extension = '.swift'
        Code = @'
print("Hello from Swift!")
'@
    }
    'TypeScript' = @{
        Extension = '.ts'
        Code = @'
console.log("Hello from TypeScript!");
'@
    }
    'V' = @{
        Extension = '.v'
        Code = @'
fn main() {
    println('Hello from V!')
}
'@
    }
    'Zig' = @{
        Extension = '.zig'
        Code = @'
const std = @import("std");
pub fn main() void {
    std.debug.print("Hello from Zig!\n", .{});
}
'@
    }
}

# Results tracking
$Results = @()
$TotalTests = 0
$PassedTests = 0
$FailedTests = 0

Write-Host "`n" -NoNewline
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  TESTING ALL PURE POWERSHELL COMPILERS" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host ""

# Get all Pure compiler files
$Compilers = Get-ChildItem -Path "d:\" -Filter "Pure-*-Compiler.ps1" | Sort-Object Name

Write-Host "[INFO] Found $($Compilers.Count) compilers to test" -ForegroundColor Yellow
Write-Host ""

foreach ($Compiler in $Compilers) {
    $TotalTests++
    $CompilerName = $Compiler.BaseName -replace 'Pure-', '' -replace '-Compiler', ''
    
    Write-Host "[$TotalTests/$($Compilers.Count)] Testing $CompilerName Compiler..." -ForegroundColor Cyan
    
    # Check if we have a test program for this language
    if (-not $TestPrograms.ContainsKey($CompilerName)) {
        Write-Host "  [SKIP] No test program defined for $CompilerName" -ForegroundColor Yellow
        $Results += [PSCustomObject]@{
            Compiler = $CompilerName
            Status = 'SKIPPED'
            Reason = 'No test program'
            CompilationTime = 'N/A'
            OutputSize = 'N/A'
        }
        continue
    }
    
    $TestInfo = $TestPrograms[$CompilerName]
    $SourceFile = "d:\test_$CompilerName$($TestInfo.Extension)"
    $OutputFile = "d:\test_$CompilerName.exe"
    
    # Create test source file
    try {
        Set-Content -Path $SourceFile -Value $TestInfo.Code -Force
        Write-Host "  [CREATE] Test source: $SourceFile" -ForegroundColor Gray
    } catch {
        Write-Host "  [ERROR] Failed to create test file: $_" -ForegroundColor Red
        $Results += [PSCustomObject]@{
            Compiler = $CompilerName
            Status = 'FAILED'
            Reason = "File creation error: $_"
            CompilationTime = 'N/A'
            OutputSize = 'N/A'
        }
        if ($StopOnError) { break }
        continue
    }
    
    # Run compiler
    try {
        $StartTime = Get-Date
        $Output = & $Compiler.FullName -SourceFile $SourceFile -OutputFile $OutputFile 2>&1
        $EndTime = Get-Date
        $CompilationTime = ($EndTime - $StartTime).TotalMilliseconds
        
        # Check if output file was created
        if (Test-Path $OutputFile) {
            $OutputSize = (Get-Item $OutputFile).Length
            Write-Host "  [SUCCESS] Compiled successfully" -ForegroundColor Green
            Write-Host "  [INFO] Time: $([Math]::Round($CompilationTime, 2))ms | Size: $OutputSize bytes" -ForegroundColor Gray
            $PassedTests++
            
            $Results += [PSCustomObject]@{
                Compiler = $CompilerName
                Status = 'PASSED'
                Reason = 'Compilation successful'
                CompilationTime = "$([Math]::Round($CompilationTime, 2))ms"
                OutputSize = "$OutputSize bytes"
            }
        } else {
            Write-Host "  [FAILED] No output file generated" -ForegroundColor Red
            Write-Host "  [OUTPUT] $Output" -ForegroundColor Gray
            $FailedTests++
            
            $Results += [PSCustomObject]@{
                Compiler = $CompilerName
                Status = 'FAILED'
                Reason = 'No output file'
                CompilationTime = "$([Math]::Round($CompilationTime, 2))ms"
                OutputSize = 'N/A'
            }
            
            if ($StopOnError) { break }
        }
    } catch {
        Write-Host "  [ERROR] Compilation failed: $_" -ForegroundColor Red
        $FailedTests++
        
        $Results += [PSCustomObject]@{
            Compiler = $CompilerName
            Status = 'ERROR'
            Reason = $_.Exception.Message
            CompilationTime = 'N/A'
            OutputSize = 'N/A'
        }
        
        if ($StopOnError) { break }
    }
    
    Write-Host ""
}

# Summary
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  TEST SUMMARY" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Tests:  $TotalTests" -ForegroundColor White
Write-Host "Passed:       $PassedTests" -ForegroundColor Green
Write-Host "Failed:       $FailedTests" -ForegroundColor Red
Write-Host "Success Rate: $([Math]::Round(($PassedTests / $TotalTests) * 100, 2))%" -ForegroundColor $(if ($PassedTests -eq $TotalTests) { 'Green' } else { 'Yellow' })
Write-Host ""

# Detailed results table
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  DETAILED RESULTS" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor Cyan
$Results | Format-Table -AutoSize

# Export results to CSV
$ResultsFile = "d:\Pure-Compiler-Test-Results-$(Get-Date -Format 'yyyyMMdd-HHmm').csv"
$Results | Export-Csv -Path $ResultsFile -NoTypeInformation
Write-Host "[SAVED] Results exported to: $ResultsFile" -ForegroundColor Green
Write-Host ""

# Cleanup test files
Write-Host "[CLEANUP] Removing test files..." -ForegroundColor Gray
Get-ChildItem -Path "d:\" -Filter "test_*" | Remove-Item -Force -ErrorAction SilentlyContinue
Write-Host "[DONE] Testing complete!" -ForegroundColor Green

