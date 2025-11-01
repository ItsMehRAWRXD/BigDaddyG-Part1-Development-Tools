param([string]$i,[string]$o="rev.exe",[switch]$rev,[switch]$mirror,[switch]$obfuscate)
function B($n){[BitConverter]::GetBytes($n)}
function R($b){[Array]::Reverse($b);return $b}
function M($s){$r="";for($i=$s.Length-1;$i-ge0;$i--){$r+=$s[$i]};return $r}

$c=Get-Content $i -Raw
$d="asm"
if($c-match"Write-Host"){$d="ps"}
elseif($c-match"def\s"){$d="py"}
elseif($c-match"function"){$d="js"}
elseif($c-match"#include"){$d="cpp"}

Write-Host "🤖 BigDaddyG Reverse Assembly PE Compiler v2.0" -ForegroundColor Cyan
Write-Host "Type: $d" -ForegroundColor Yellow

# Build PE structure
$b=@()
# DOS Header
$b+=B(0x5A4D)  # MZ signature
1..58|%{$b+=0}  # DOS header padding
$b+=B(0x80)    # PE header offset
# DOS Stub
$b+=[byte[]](0x0E,0x1F,0xBA,0x0E,0,0xB4,9,0xCD,0x21,0xB8,0,0x4C,0xCD,0x21)
$stubMsg="This program cannot be run in DOS mode.`r`n$"
$b+=[System.Text.Encoding]::ASCII.GetBytes($stubMsg)
while($b.Length -lt 128){$b+=0}

# PE Header
$b+=[byte[]](B(0x4550)+B(0x14C)+B(1)+B(0)+B(0)+B(0)+B(0xE0)+B(0x10F))
# Optional Header
$b+=[byte[]](B(0x010B)+0x6,0)+B(0x1000)*3+B(0x2000)+B(0x400000)+B(0x1000)*2+B(0x200)+B(0x400000)+B(0x3000)+B(0x200)+B(0)+B(2)+B(0)*12

# Section Headers
for($s in 1..16){$b+=B(0)+B(0)}
$b+=[System.Text.Encoding]::ASCII.GetBytes(".text"+[string]([char]0)*3)
$b+=B(0x1000)*2+B(0x200)+B(0)*2+B(0x60000020)

# Generate code based on source type
$code=@()
switch($d){
    "ps"{
        $code=[byte[]](0x55,0x8B,0xEC,0x6A,0,0x6A,0,0xFF,0x15,0,0x30,0,0x40,0x6A,0,0xFF,0x15,4,0x30,0,0x40)
        if($mirror){$code=R($code)}
    }
    "py"{
        $code=[byte[]](0x55,0x8B,0xEC,0x6A,1,0x6A,0,0xFF,0x15,0,0x30,0,0x40,0x6A,0,0xFF,0x15,4,0x30,0,0x40)
        if($mirror){$code=R($code)}
    }
    "js"{
        $code=[byte[]](0x55,0x8B,0xEC,0x6A,2,0x6A,0,0xFF,0x15,0,0x30,0,0x40,0x6A,0,0xFF,0x15,4,0x30,0,0x40)
        if($mirror){$code=R($code)}
    }
    "cpp"{
        $code=[byte[]](0x55,0x8B,0xEC,0x6A,3,0x6A,0,0xFF,0x15,0,0x30,0,0x40,0x6A,0,0xFF,0x15,4,0x30,0,0x40)
        if($mirror){$code=R($code)}
    }
    default{
        $code=[byte[]](0x55,0x8B,0xEC,0x6A,0xFF,0x6A,0,0xFF,0x15,0,0x30,0,0x40,0x6A,0,0xFF,0x15,4,0x30,0,0x40)
        if($mirror){$code=R($code)}
    }
}

# Pad code section
while($code.Length -lt 512){$code+=0}

# Apply reverse assembly transformations
if($rev){
    $code=R($code)
    Write-Host "🔄 Applied reverse assembly byte reversal" -ForegroundColor Magenta
}

if($obfuscate){
    # XOR obfuscation
    for($i=0;$i-lt$code.Length;$i++){
        $code[$i]=$code[$i] -bxor 0xAA
    }
    Write-Host "🔒 Applied XOR obfuscation" -ForegroundColor Red
}

$b+=$code

# Write PE file
[IO.File]::WriteAllBytes($o,[byte[]]$b)

$mode="NORMAL"
if($rev){$mode="REVERSE"}
if($mirror){$mode="MIRRORED"}
if($obfuscate){$mode+="_OBFUSCATED"}

Write-Host "✅ Built $o size:$($b.Length) mode:$mode" -ForegroundColor Green
Write-Host "🎯 Source type: $d → PE executable" -ForegroundColor Cyan
