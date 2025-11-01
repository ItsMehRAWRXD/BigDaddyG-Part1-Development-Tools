# Compile Go program
Import-Module .\Compilers\OmegaBuild-Universal-Enhanced.psm1
Invoke-OmegaBuild -InputFile .\Examples\hello.go -OutputFile .\hello.exe
.\hello.exe
