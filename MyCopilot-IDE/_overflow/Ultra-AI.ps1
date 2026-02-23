# Ultra-Compact AI - <1000 chars, Pure Text Intelligence
$d=@{"hi"=@("Hello!","Hi!","Greetings!");"bye"=@("Goodbye!","See ya!","Later!");"code"=@("I'll generate code!","Creating...","Building...");"help"=@("I can help!","What do you need?","Ask me anything!")}
function ai($t){
if($t){$t=$t.ToLower();foreach($k in $d.Keys){if($t-like "*$k*"){return ($d[$k]|Get-Random)}}}
return "I understand. I'm the original AI - ask me anything."
}
Write-Host "🧠 Ultra AI - The Original (<1000 chars)" -ForegroundColor Cyan
while(1){
$r=Read-Host "You"
if($r-eq"quit"){break}
Write-Host "AI: $(ai $r)" -ForegroundColor Green
}
Write-Host "✅ Ultra AI session complete!" -ForegroundColor Green
