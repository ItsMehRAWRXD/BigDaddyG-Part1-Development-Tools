# Example: Create a 64-bit GUI application with MessageBox

. .\New-PE.ps1

# 64-bit shellcode that displays a MessageBox
# Uses user32.dll: MessageBoxA
# Uses kernel32.dll: ExitProcess

$msgBoxCode = @(
    # Entry point
    0x48, 0x83, 0xEC, 0x28,                          # sub rsp, 0x28 (shadow space)
    
    # MessageBoxA(NULL, "Hello from custom PE!", "PE Generator", MB_OK | MB_ICONINFORMATION)
    0x48, 0x31, 0xC9,                                # xor rcx, rcx (hWnd = NULL)
    0x48, 0x8D, 0x15, 0x28, 0x00, 0x00, 0x00,       # lea rdx, [rel lpText]
    0x4C, 0x8D, 0x05, 0x40, 0x00, 0x00, 0x00,       # lea r8, [rel lpCaption]
    0x41, 0xB9, 0x40, 0x00, 0x00, 0x00,             # mov r9d, 0x40 (MB_ICONINFORMATION)
    0xFF, 0x15, 0x0C, 0x00, 0x00, 0x00,             # call qword ptr [rel MessageBoxA_IAT]
    
    # ExitProcess(0)
    0x31, 0xC9,                                      # xor ecx, ecx
    0xFF, 0x15, 0x0E, 0x00, 0x00, 0x00,             # call qword ptr [rel ExitProcess_IAT]
    
    0xC3,                                            # ret
    
    # IAT placeholders
    # MessageBoxA_IAT:
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    # ExitProcess_IAT:
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    
    # String data
    # lpText: "Hello from custom PE!"
    0x48, 0x65, 0x6C, 0x6C, 0x6F, 0x20, 0x66, 0x72,
    0x6F, 0x6D, 0x20, 0x63, 0x75, 0x73, 0x74, 0x6F,
    0x6D, 0x20, 0x50, 0x45, 0x21, 0x00,
    
    # lpCaption: "PE Generator"
    0x50, 0x45, 0x20, 0x47, 0x65, 0x6E, 0x65, 0x72,
    0x61, 0x74, 0x6F, 0x72, 0x00
)

New-PE -Path "messagebox.exe" `
       -x64 `
       -Exe `
       -CodeBytes $msgBoxCode `
       -Imports @(
           @{DLL='user32.dll'; Functions=@('MessageBoxA')},
           @{DLL='kernel32.dll'; Functions=@('ExitProcess')}
       ) `
       -Subsystem GUI `
       -EntryPoint 0 `
       -GenerateRelocations `
       -DllCharacteristics 0x8160

Write-Host "`n[INFO] Running messagebox.exe..." -ForegroundColor Cyan
Start-Process -FilePath ".\messagebox.exe" -Wait
Write-Host "[INFO] MessageBox displayed successfully" -ForegroundColor Green

