# Hand-crafted PE - Exit Code Demo
Import-Module .\Compilers\HandCrafted\NativePE.psm1
New-NativePE -OutputPath .\output.exe -ExitCode 42
.\output.exe
Write-Host "Exit Code: $LASTEXITCODE" -ForegroundColor Green
