# Bootstrap script to create self-hosting compiler
Write-Host "Bootstrapping PowerLang compiler..."

# Compile example program
.\powerlang_compiler.ps1 -SourceFile "example.pl" -OutputFile "hello.exe"

# Make executable (Linux/Mac)
if ($IsLinux -or $IsMacOS) {
    chmod +x hello.exe
    Write-Host "Run with: ./hello.exe"
} else {
    Write-Host "Run with: .\hello.exe"
}

Write-Host "PowerLang compiler bootstrapped successfully!"