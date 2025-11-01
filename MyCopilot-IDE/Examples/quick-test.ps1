$hook = "c:\Users\HiH8e\.cursor\hooks\beforePromptSubmit.ps1"
$test = '{"test":"small"}' 
$result = $test | & $hook
Write-Host "Input: $test"
Write-Host "Output: $result"
Write-Host "Status: $(if($result -eq $test){'✅ PASS'}else{'❌ FAIL'})"