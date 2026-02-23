# BigDaddyG Ultra Lambda Compiler - 1000 chars max
param($f,$o,$r="python3.9")
$L=@{"mov"="=";"add"="+";"sub"="-"};$T=@{"python3.9"="py";"nodejs18.x"="js";"powershell"="ps1"}
$c=@"
import json,boto3
def lambda_handler(e,c):
 try:r=process(e);return{'statusCode':200,'body':json.dumps({'result':r})}
 except Exception as ex:return{'statusCode':500,'body':json.dumps({'error':str(ex)})}
def process(e):
 r={}
"@
if($f){$a=Get-Content $f;$a|%{if($_-match'(\w+)\s+(\w+)\s+(\w+)'){$op=$matches[1];$v1=$matches[2];$v2=$matches[3];switch($op){'mov'{$c+=" r['$v1']=$v2`n"}'add'{$c+=" r['sum']=$v1+$v2`n"}'sub'{$c+=" r['diff']=$v1-$v2`n"}}}};$c+=" return r`n";$c|Out-File "$o\lambda_function.$($T[$r])" -Encoding UTF8;Write-Host "✅ Lambda compiled: $($T[$r])"}