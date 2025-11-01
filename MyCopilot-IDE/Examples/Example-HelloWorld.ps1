# Example: Create a 64-bit "Hello World" console application

. .\New-PE.ps1

# 64-bit shellcode that displays "Hello from PE!" to console
# Uses kernel32.dll: GetStdHandle, WriteFile, ExitProcess

$helloCode = @(
    # Entry point
    0x48, 0x83, 0xEC, 0x28,                          # sub rsp, 0x28 (shadow space + alignment)
    
    # GetStdHandle(STD_OUTPUT_HANDLE = -11)
    0x48, 0xC7, 0xC1, 0xF5, 0xFF, 0xFF, 0xFF,       # mov rcx, -11
    0xFF, 0x15, 0x3A, 0x00, 0x00, 0x00,             # call qword ptr [rel GetStdHandle_IAT]
    0x48, 0x89, 0xC7,                                # mov rdi, rax (save handle)
    
    # WriteFile(hStdOut, message, length, &written, NULL)
    0x48, 0x89, 0xF9,                                # mov rcx, rdi (handle)
    0x48, 0x8D, 0x15, 0x35, 0x00, 0x00, 0x00,       # lea rdx, [rel message]
    0x41, 0xB8, 0x10, 0x00, 0x00, 0x00,             # mov r8d, 16 (message length)
    0x4C, 0x8D, 0x4C, 0x24, 0x20,                   # lea r9, [rsp+0x20] (&written)
    0x48, 0xC7, 0x44, 0x24, 0x20, 0x00, 0x00, 0x00, 0x00, # mov qword ptr [rsp+0x20], 0
    0xFF, 0x15, 0x23, 0x00, 0x00, 0x00,             # call qword ptr [rel WriteFile_IAT]
    
    # ExitProcess(0)
    0x31, 0xC9,                                      # xor ecx, ecx
    0xFF, 0x15, 0x1D, 0x00, 0x00, 0x00,             # call qword ptr [rel ExitProcess_IAT]
    
    0xC3,                                            # ret (should never reach)
    
    # IAT placeholders (filled by loader)
    # GetStdHandle_IAT:
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    # WriteFile_IAT:
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    # ExitProcess_IAT:
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    
    # Message string
    # "Hello from PE!\r\n"
    0x48, 0x65, 0x6C, 0x6C, 0x6F, 0x20, 0x66, 0x72,
    0x6F, 0x6D, 0x20, 0x50, 0x45, 0x21, 0x0D, 0x0A
)

New-PE -Path "hello.exe" `
       -x64 `
       -Exe `
       -CodeBytes $helloCode `
       -Imports @(@{DLL='kernel32.dll'; Functions=@('GetStdHandle','WriteFile','ExitProcess')}) `
       -Subsystem Console `
       -EntryPoint 0 `
       -GenerateRelocations

Write-Host "`n[INFO] Running hello.exe..." -ForegroundColor Cyan
& .\hello.exe
Write-Host "[INFO] Exit code: $LASTEXITCODE" -ForegroundColor Cyan

