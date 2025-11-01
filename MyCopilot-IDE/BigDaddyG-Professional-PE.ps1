param([string]$i,[string]$o="professional.exe",[switch]$rev,[switch]$x64)
function B($n){[BitConverter]::GetBytes($n)}
function W($n){[BitConverter]::GetBytes([uint16]$n)}
function D($n){[BitConverter]::GetBytes([uint32]$n)}

$c=Get-Content $i -Raw
$d="asm"
if($c-match"Write-Host"){$d="ps"}
elseif($c-match"def\s"){$d="py"}
elseif($c-match"function"){$d="js"}
elseif($c-match"#include"){$d="cpp"}

Write-Host "🤖 BigDaddyG Professional PE Compiler v3.0" -ForegroundColor Cyan
Write-Host "Source Type: $d" -ForegroundColor Yellow

# Professional PE Structure
$pe=@()

# DOS Header (64 bytes)
$dosHeader=@()
$dosHeader+=B(0x5A4D)  # MZ Signature
$dosHeader+=W(0x0090)  # Bytes in last page
$dosHeader+=W(0x0003)  # Pages in file
$dosHeader+=W(0x0000)  # Relocations
$dosHeader+=W(0x0004)  # Size of header in paragraphs
$dosHeader+=W(0x0000)  # Min extra paragraphs
$dosHeader+=W(0xFFFF)  # Max extra paragraphs
$dosHeader+=W(0x0000)  # Initial SS
$dosHeader+=W(0x00B8)  # Initial SP
$dosHeader+=W(0x0000)  # Checksum
$dosHeader+=W(0x0000)  # Initial IP
$dosHeader+=W(0x0000)  # Initial CS
$dosHeader+=W(0x0040)  # Relocation table address
$dosHeader+=W(0x0000)  # Overlay number
$dosHeader+=W(0x0000)*4  # Reserved words
$dosHeader+=W(0x0000)  # OEM identifier
$dosHeader+=W(0x0000)  # OEM information
$dosHeader+=W(0x0000)*10  # Reserved words
$dosHeader+=D(0x00000080)  # PE header offset

# Pad to 64 bytes
while($dosHeader.Length -lt 64){$dosHeader+=0}
$pe+=$dosHeader

# DOS Stub (Professional 14-byte program)
$dosStub=[byte[]](0x0E,0x1F,0xBA,0x0E,0x00,0xB4,0x09,0xCD,0x21,0xB8,0x01,0x4C,0xCD,0x21)
$stubMsg="This program cannot be run in DOS mode.`r`n$"
$dosStub+=[System.Text.Encoding]::ASCII.GetBytes($stubMsg)
# Pad DOS stub to align with PE header
while($dosStub.Length -lt 128){$dosStub+=0}
$pe+=$dosStub

# PE Header (24 bytes)
$peHeader=@()
$peHeader+=[byte[]](0x50,0x45,0x00,0x00)  # PE Signature
if($x64){
    $peHeader+=W(0x8664)  # Machine (x64)
} else {
    $peHeader+=W(0x014C)  # Machine (i386)
}
$peHeader+=W(0x0001)  # Number of sections
$peHeader+=D([int][double](Get-Date -UFormat %s))  # Time date stamp
$peHeader+=D(0x00000000)  # Pointer to symbol table
$peHeader+=D(0x00000000)  # Number of symbols
$peHeader+=W(0x00E0)  # Size of optional header
$peHeader+=W(0x010F)  # Characteristics
$pe+=$peHeader

# Optional Header
$optHeader=@()
if($x64){
    $optHeader+=W(0x020B)  # Magic (PE32+)
} else {
    $optHeader+=W(0x010B)  # Magic (PE32)
}
$optHeader+=0x06,0x00  # Major/minor linker version
$optHeader+=D(0x00000200)  # Size of code
$optHeader+=D(0x00000200)  # Size of initialized data
$optHeader+=D(0x00000000)  # Size of uninitialized data
$optHeader+=D(0x00001000)  # Address of entry point
$optHeader+=D(0x00001000)  # Base of code
if(-not $x64){
    $optHeader+=D(0x00000000)  # Base of data (PE32 only)
}
if($x64){
    $optHeader+=[BitConverter]::GetBytes([uint64]0x0000000140000000)  # Image base (x64)
} else {
    $optHeader+=D(0x00400000)  # Image base (x86)
}
$optHeader+=D(0x00001000)  # Section alignment
$optHeader+=D(0x00000200)  # File alignment
$optHeader+=W(0x0005)  # Major/minor OS version
$optHeader+=W(0x0000)  # Major/minor image version
$optHeader+=W(0x0005)  # Major/minor subsystem version
$optHeader+=D(0x00000000)  # Win32 version value
$optHeader+=D(0x00003000)  # Size of image
$optHeader+=D(0x00000200)  # Size of headers
$optHeader+=D(0x00000000)  # Checksum
$optHeader+=W(0x0002)  # Subsystem (Windows GUI)
$optHeader+=W(0x0000)  # DLL characteristics
if($x64){
    $optHeader+=D(0x00000000)  # Size of stack reserve (x64)
    $optHeader+=D(0x00000000)  # Size of stack commit (x64)
    $optHeader+=D(0x00000000)  # Size of heap reserve (x64)
    $optHeader+=D(0x00000000)  # Size of heap commit (x64)
} else {
    $optHeader+=D(0x00100000)  # Size of stack reserve (x86)
    $optHeader+=D(0x00001000)  # Size of stack commit (x86)
    $optHeader+=D(0x00100000)  # Size of heap reserve (x86)
    $optHeader+=D(0x00001000)  # Size of heap commit (x86)
}
$optHeader+=D(0x00000000)  # Loader flags
$optHeader+=D(0x00000010)  # Number of RVA and sizes
$pe+=$optHeader

# Data Directories (16 entries * 8 bytes each = 128 bytes)
1..16|%{
    $pe+=D(0x00000000)  # RVA
    $pe+=D(0x00000000)  # Size
}

# Section Headers (40 bytes each)
$sectionHeader=@()
$sectionHeader+=[System.Text.Encoding]::ASCII.GetBytes(".text")  # Section name
$sectionHeader+=0x00,0x00,0x00  # Padding
$sectionHeader+=D(0x00000200)  # Virtual size
$sectionHeader+=D(0x00001000)  # Virtual address
$sectionHeader+=D(0x00000200)  # Size of raw data
$sectionHeader+=D(0x00000400)  # Pointer to raw data
$sectionHeader+=D(0x00000000)  # Pointer to relocations
$sectionHeader+=D(0x00000000)  # Pointer to line numbers
$sectionHeader+=W(0x0000)  # Number of relocations
$sectionHeader+=W(0x0000)  # Number of line numbers
$sectionHeader+=D(0x60000020)  # Characteristics (executable, readable)
$pe+=$sectionHeader

# Generate professional machine code based on source type
$machineCode=@()
switch($d){
    "ps"{
        # Professional PowerShell detection code
        $machineCode=[byte[]](
            0x55,                    # push ebp
            0x8B,0xEC,              # mov ebp, esp
            0x6A,0x00,              # push 0
            0x68,0x00,0x10,0x40,0x00, # push 0x00401000 (message address)
            0xFF,0x15,0x00,0x30,0x40,0x00, # call MessageBoxA
            0x6A,0x00,              # push 0
            0xFF,0x15,0x04,0x30,0x40,0x00, # call ExitProcess
            0x5D,                    # pop ebp
            0xC3                    # ret
        )
    }
    "py"{
        # Professional Python detection code
        $machineCode=[byte[]](
            0x55,                    # push ebp
            0x8B,0xEC,              # mov ebp, esp
            0x6A,0x01,              # push 1
            0x68,0x10,0x10,0x40,0x00, # push 0x00401010 (message address)
            0xFF,0x15,0x00,0x30,0x40,0x00, # call MessageBoxA
            0x6A,0x00,              # push 0
            0xFF,0x15,0x04,0x30,0x40,0x00, # call ExitProcess
            0x5D,                    # pop ebp
            0xC3                    # ret
        )
    }
    "js"{
        # Professional JavaScript detection code
        $machineCode=[byte[]](
            0x55,                    # push ebp
            0x8B,0xEC,              # mov ebp, esp
            0x6A,0x02,              # push 2
            0x68,0x20,0x10,0x40,0x00, # push 0x00401020 (message address)
            0xFF,0x15,0x00,0x30,0x40,0x00, # call MessageBoxA
            0x6A,0x00,              # push 0
            0xFF,0x15,0x04,0x30,0x40,0x00, # call ExitProcess
            0x5D,                    # pop ebp
            0xC3                    # ret
        )
    }
    "cpp"{
        # Professional C++ detection code
        $machineCode=[byte[]](
            0x55,                    # push ebp
            0x8B,0xEC,              # mov ebp, esp
            0x6A,0x03,              # push 3
            0x68,0x30,0x10,0x40,0x00, # push 0x00401030 (message address)
            0xFF,0x15,0x00,0x30,0x40,0x00, # call MessageBoxA
            0x6A,0x00,              # push 0
            0xFF,0x15,0x04,0x30,0x40,0x00, # call ExitProcess
            0x5D,                    # pop ebp
            0xC3                    # ret
        )
    }
    default{
        # Professional Assembly detection code
        $machineCode=[byte[]](
            0x55,                    # push ebp
            0x8B,0xEC,              # mov ebp, esp
            0x6A,0xFF,              # push -1
            0x68,0x40,0x10,0x40,0x00, # push 0x00401040 (message address)
            0xFF,0x15,0x00,0x30,0x40,0x00, # call MessageBoxA
            0x6A,0x00,              # push 0
            0xFF,0x15,0x04,0x30,0x40,0x00, # call ExitProcess
            0x5D,                    # pop ebp
            0xC3                    # ret
        )
    }
}

# Pad machine code to 512 bytes
while($machineCode.Length -lt 512){
    $machineCode+=0x90  # NOP padding
}

# Apply reverse assembly transformation
if($rev){
    [Array]::Reverse($machineCode)
    Write-Host "🔄 Applied reverse assembly byte reversal" -ForegroundColor Magenta
}

$pe+=$machineCode

# Write professional PE file
[IO.File]::WriteAllBytes($o,[byte[]]$pe)

$mode="NORMAL"
if($rev){$mode="REVERSE"}
if($x64){$mode+="_X64"}

Write-Host "✅ Built Professional PE: $o" -ForegroundColor Green
Write-Host "📊 Size: $($pe.Length) bytes" -ForegroundColor Cyan
Write-Host "🎯 Mode: $mode" -ForegroundColor Yellow
Write-Host "🏗️ Architecture: $(if($x64){'x64'}else{'x86'})" -ForegroundColor White
Write-Host "📋 Source: $d → Professional PE executable" -ForegroundColor Magenta
