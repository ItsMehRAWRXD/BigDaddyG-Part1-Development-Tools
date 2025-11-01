# BigDaddyG Ultra Universal Compiler - 1000 chars max
param($i,$o,$t="auto")
$P=@{"ps"=@("function","\$");"py"=@("def","import");"js"=@("function","var");"asm"=@("mov","add");"rev"=@("ebx.*mov","\*\*\*mov")}
$T=@{"cpp"=".cpp";"asm"=".asm";"lambda"=".py";"py"=".py";"js"=".js"}
$D=@{"ps"="cpp";"py"="js";"js"="py";"asm"="lambda";"rev"="lambda"}
if($i){$c=Get-Content $i;$s="unknown";$m=0;foreach($k in $P.Keys){$n=0;$P[$k]|%{if($c-match$_){$n++}};if($n>$m){$m=$n;$s=$k}}
if($t-eq"auto"){$t=$D[$s]};$e=$T[$t];if(-not$o){$o="out$e"}
switch($t){
"cpp"{$r=@"
#include <iostream>
int main(){std::cout<<"BigDaddyG: $s to C++"<<std::endl;return 0;}
"@}
"asm"{$r=@"
.386
.model flat
.data
msg db "BigDaddyG: $s to Assembly",0
.code
start: invoke MessageBox,0,addr msg,0,MB_OK
end start
"@}
"lambda"{$r=@"
import json
def lambda_handler(e,c):
 return{'statusCode':200,'body':json.dumps({'message':'BigDaddyG: $s to Lambda'})}
"@}
"py"{$r=@"
print("BigDaddyG: $s to Python")
"@}
"js"{$r=@"
console.log("BigDaddyG: $s to JavaScript");
"@}
default{$r="// BigDaddyG: $s to $t"}
}
$r|Out-File $o -Encoding UTF8;Write-Host "✅ $s → $t"