# Example: Create a 32-bit console application

. .\New-PE.ps1

# 32-bit shellcode that displays "Hello from 32-bit PE!" to console
# Uses kernel32.dll: GetStdHandle, WriteFile, ExitProcess

$hello32Code = @(
    # Entry point
    # GetStdHandle(STD_OUTPUT_HANDLE = -11)
    0x6A, 0xF5,                                      # push -11
    0xFF, 0x15, 0x2C, 0x00, 0x40, 0x00,             # call dword ptr [GetStdHandle_IAT]
    0x89, 0xC7,                                      # mov edi, eax (save handle)
    
    # WriteFile(hStdOut, message, length, &written, NULL)
    0x6A, 0x00,                                      # push NULL
    0x8D, 0x44, 0x24, 0x04,                         # lea eax, [esp+4] (&written)
    0x50,                                            # push eax
    0x6A, 0x17,                                      # push 23 (message length)
    0x68, 0x38, 0x00, 0x40, 0x00,                   # push offset message
    0x57,                                            # push edi (handle)
    0xFF, 0x15, 0x30, 0x00, 0x40, 0x00,             # call dword ptr [WriteFile_IAT]
    
    # ExitProcess(0)
    0x6A, 0x00,                                      # push 0
    0xFF, 0x15, 0x34, 0x00, 0x40, 0x00,             # call dword ptr [ExitProcess_IAT]
    
    0xC3,                                            # ret
    
    # IAT placeholders (absolute addresses for 32-bit)
    # GetStdHandle_IAT @ 0x40002C:
    0x00, 0x00, 0x00, 0x00,
    # WriteFile_IAT @ 0x400030:
    0x00, 0x00, 0x00, 0x00,
    # ExitProcess_IAT @ 0x400034:
    0x00, 0x00, 0x00, 0x00,
    
    # Message string @ 0x400038
    # "Hello from 32-bit PE!\r\n"
    0x48, 0x65, 0x6C, 0x6C, 0x6F, 0x20, 0x66, 0x72,
    0x6F, 0x6D, 0x20, 0x33, 0x32, 0x2D, 0x62, 0x69,
    0x74, 0x20, 0x50, 0x45, 0x21, 0x0D, 0x0A
)

New-PE -Path "hello32.exe" `
       -Exe `
       -CodeBytes $hello32Code `
       -Imports @(@{DLL='kernel32.dll'; Functions=@('GetStdHandle','WriteFile','ExitProcess')}) `
       -Subsystem Console `
       -EntryPoint 0 `
       -ImageBase 0x00400000 `
       -GenerateRelocations

Write-Host "`n[INFO] 32-bit executable created" -ForegroundColor Green
Write-Host "[INFO] Note: 32-bit executables require appropriate runtime support" -ForegroundColor Yellow

