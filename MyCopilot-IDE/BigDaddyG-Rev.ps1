param([string]$i,[string]$o="rev.exe",[switch]$rev)
function B($n){[BitConverter]::GetBytes($n)}
$c=Get-Content $i -Raw
$d="asm";if($c-match"Write-Host"){$d="ps"}elseif($c-match"def\s"){$d="py"}
"Type:$d"
$b=@();$b+=B(0x5A4D);1..58|%{$b+=0};$b+=B(0x80);$b+=[byte[]](0x0E,0x1F,0xBA,0x0E,0,0xB4,9,0xCD,0x21,0xB8,0,0x4C,0xCD,0x21)
$b+=[byte[]](B(0x4550)+B(0x14C)+B(1)+B(0)+B(0)+B(0)+B(0xE0)+B(0x10F))
$opt=@();$opt+=B(0x010B);$opt+=0x6,0;$opt+=B(0x1000);$opt+=B(0x1000);$opt+=B(0x1000);$opt+=B(0x2000);$opt+=B(0x400000);$opt+=B(0x1000);$opt+=B(0x1000);$opt+=B(0x200);$opt+=B(0x400000);$opt+=B(0x3000);$opt+=B(0x200);$opt+=B(0);$opt+=B(2);1..12|%{$opt+=B(0)}
$b+=[byte[]]$opt
1..16|%{$b+=B(0);$b+=B(0)}
$b+=[System.Text.Encoding]::ASCII.GetBytes(".text"+[string]([char]0)*3)
$b+=B(0x1000);$b+=B(0x1000);$b+=B(0x200);$b+=B(0);$b+=B(0);$b+=B(0x60000020)
$code=[byte[]](0x55,0x8B,0xEC,0x6A,0,0x6A,0,0xFF,0x15,0,0x30,0,0x40,0x6A,0,0xFF,0x15,4,0x30,0,0x40)
while($code.Length -lt 512){$code+=0}
if($rev){[Array]::Reverse($code)}
$b+=$code
[IO.File]::WriteAllBytes($o,[byte[]]$b)
"Built $o size:$($b.Length) mode:$(if($rev){"REVERSE"}else{"NORMAL"})"
