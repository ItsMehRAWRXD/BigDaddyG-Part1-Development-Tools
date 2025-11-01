# Example: Create a 64-bit DLL with exported functions

. .\New-PE.ps1

# 64-bit DLL code with DllMain entry point
# DllMain(HINSTANCE hinstDLL, DWORD fdwReason, LPVOID lpvReserved)

$dllCode = @(
    # DllMain entry point
    # Standard DllMain that returns TRUE
    
    0x48, 0x83, 0xEC, 0x28,                          # sub rsp, 0x28 (shadow space)
    
    # Check fdwReason (rdx)
    0x83, 0xFA, 0x01,                                # cmp edx, 1 (DLL_PROCESS_ATTACH)
    0x75, 0x0A,                                      # jne skip_init
    
    # Process attach - could initialize here
    # For now, just continue
    
    # skip_init:
    # Return TRUE
    0xB8, 0x01, 0x00, 0x00, 0x00,                   # mov eax, 1 (TRUE)
    0x48, 0x83, 0xC4, 0x28,                          # add rsp, 0x28
    0xC3,                                            # ret
    
    # Padding to align exported functions
    0x90, 0x90, 0x90, 0x90, 0x90, 0x90, 0x90, 0x90,
    0x90, 0x90, 0x90, 0x90, 0x90, 0x90, 0x90, 0x90,
    
    # Exported function 1: Add(int a, int b) - returns a + b
    # RCX = a, RDX = b
    0x8B, 0xC1,                                      # mov eax, ecx
    0x03, 0xC2,                                      # add eax, edx
    0xC3,                                            # ret
    
    # Padding
    0x90, 0x90, 0x90, 0x90, 0x90,
    
    # Exported function 2: Multiply(int a, int b) - returns a * b
    # RCX = a, RDX = b
    0x8B, 0xC1,                                      # mov eax, ecx
    0x0F, 0xAF, 0xC2,                                # imul eax, edx
    0xC3,                                            # ret
    
    # Padding
    0x90, 0x90, 0x90, 0x90, 0x90,
    
    # Exported function 3: GetVersion() - returns version number
    0xB8, 0x00, 0x01, 0x00, 0x00,                   # mov eax, 0x100 (version 1.0)
    0xC3                                             # ret
)

New-PE -Path "mylib.dll" `
       -x64 `
       -CodeBytes $dllCode `
       -Exports @('Add', 'Multiply', 'GetVersion') `
       -Subsystem Console `
       -EntryPoint 0 `
       -GenerateRelocations `
       -DllCharacteristics 0x8160

Write-Host "`n[SUCCESS] DLL created: mylib.dll" -ForegroundColor Green
Write-Host "[INFO] Exported functions: Add, Multiply, GetVersion" -ForegroundColor Cyan
Write-Host "`n[INFO] Verifying DLL..." -ForegroundColor Cyan

# Verify with dumpbin if available
if (Get-Command dumpbin -ErrorAction SilentlyContinue) {
    Write-Host "`n--- DUMPBIN /EXPORTS output ---" -ForegroundColor Yellow
    dumpbin /exports mylib.dll | Select-String -Pattern "Add|Multiply|GetVersion|ordinal"
} else {
    Write-Host "[INFO] dumpbin not found - install Visual Studio to verify exports" -ForegroundColor Yellow
}

# Display DLL info
$dllInfo = Get-Item mylib.dll
Write-Host "`n[INFO] DLL size: $($dllInfo.Length) bytes" -ForegroundColor Cyan
Write-Host "[INFO] DLL path: $($dllInfo.FullName)" -ForegroundColor Cyan

