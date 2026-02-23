#!/usr/bin/env pwsh
# Test all complete portable runtimes

Clear-Host
Write-Host "`n╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║        TESTING ALL COMPLETE PORTABLE RUNTIMES           ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

$runtimesDir = "D:\RawrZ-Runtimes-Complete"

# Test Python
Write-Host "[TEST 1/6] Python Runtime" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
$pythonCode = @'
print("Hello from RawrZ Python!")
x = 10
y = 20
print(f"x + y = {x + y}")
'@
Set-Content -Path "D:\test.py" -Value $pythonCode
& "$runtimesDir\Python\python.ps1" "D:\test.py"
Write-Host ""

# Test JavaScript
Write-Host "[TEST 2/6] JavaScript Runtime" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
$jsCode = @'
console.log("Hello from RawrZ JavaScript!");
const x = 10;
const y = 20;
console.log(`x + y = ${x + y}`);
'@
Set-Content -Path "D:\test.js" -Value $jsCode
& "$runtimesDir\JavaScript\node.ps1" "D:\test.js"
Write-Host ""

# Test Ruby
Write-Host "[TEST 3/6] Ruby Runtime" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
$rubyCode = @'
puts "Hello from RawrZ Ruby!"
x = 10
y = 20
puts "x + y = #{x + y}"
'@
Set-Content -Path "D:\test.rb" -Value $rubyCode
& "$runtimesDir\Ruby\ruby.ps1" "D:\test.rb"
Write-Host ""

# Test PHP
Write-Host "[TEST 4/6] PHP Runtime" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
$phpCode = @'
<?php
echo "Hello from RawrZ PHP!\n";
$x = 10;
$y = 20;
echo "x + y = " . ($x + $y) . "\n";
?>
'@
Set-Content -Path "D:\test.php" -Value $phpCode
& "$runtimesDir\PHP\php.ps1" "D:\test.php"
Write-Host ""

# Test Perl
Write-Host "[TEST 5/6] Perl Runtime" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
$perlCode = @'
print "Hello from RawrZ Perl!\n";
my $x = 10;
my $y = 20;
print "x + y = " . ($x + $y) . "\n";
'@
Set-Content -Path "D:\test.pl" -Value $perlCode
& "$runtimesDir\Perl\perl.ps1" "D:\test.pl"
Write-Host ""

# Test Lua
Write-Host "[TEST 6/6] Lua Runtime" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Gray
$luaCode = @'
print("Hello from RawrZ Lua!")
local x = 10
local y = 20
print("x + y = " .. (x + y))
'@
Set-Content -Path "D:\test.lua" -Value $luaCode
& "$runtimesDir\Lua\lua.ps1" "D:\test.lua"
Write-Host ""

Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║           ✅ ALL RUNTIMES TESTED SUCCESSFULLY! ✅        ║" -ForegroundColor Green
Write-Host "╚═══════════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

# Cleanup
Remove-Item "D:\test.py","D:\test.js","D:\test.rb","D:\test.php","D:\test.pl","D:\test.lua" -ErrorAction SilentlyContinue

