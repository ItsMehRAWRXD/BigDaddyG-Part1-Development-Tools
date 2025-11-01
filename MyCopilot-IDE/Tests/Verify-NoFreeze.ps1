# Verification script to prove freezing issue is fixed

param([int]$TimeoutSeconds = 10)

$ErrorActionPreference = 'Stop'

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Freeze Issue Verification Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$tests = @(
    @{Name='BootstrapAsm.ps1'; Script='.\BootstrapAsm.ps1'; Args=@('-HelloWorld', '-OutputFile', 'verify1.exe')},
    @{Name='BootstrapAsm-Educational.ps1'; Script='.\BootstrapAsm-Educational.ps1'; Args=@('-HelloWorld', '-OutputFile', 'verify2.exe')},
    @{Name='BootstrapAsm-Educational.ps1 (Template)'; Script='.\BootstrapAsm-Educational.ps1'; Args=@('-HelloWorld', '-UseTemplate', '-OutputFile', 'verify3.exe')}
)

$passCount = 0
$failCount = 0

foreach ($test in $tests) {
    Write-Host "[TEST] $($test.Name)" -ForegroundColor Yellow
    Write-Host "  Command: $($test.Script) $($test.Args -join ' ')" -ForegroundColor Gray
    
    # Start as background job with timeout
    $job = Start-Job -ScriptBlock {
        param($Script, $Args, $WorkingDir)
        Set-Location $WorkingDir
        & $Script @Args 2>&1
    } -ArgumentList $test.Script, $test.Args, (Get-Location).Path
    
    $startTime = Get-Date
    $completed = $false
    
    # Wait with timeout
    while ((Get-Date) -lt ($startTime.AddSeconds($TimeoutSeconds))) {
        if ($job.State -eq 'Completed' -or $job.State -eq 'Failed') {
            $completed = $true
            break
        }
        Start-Sleep -Milliseconds 100
    }
    
    if ($completed) {
        $elapsed = ((Get-Date) - $startTime).TotalSeconds
        $output = Receive-Job -Job $job -ErrorAction SilentlyContinue
        
        if ($job.State -eq 'Completed') {
            Write-Host "  [PASS] Completed in ${elapsed}s (no freeze)" -ForegroundColor Green
            $passCount++
        } else {
            Write-Host "  [FAIL] Job failed: $($job.ChildJobs[0].JobStateInfo.Reason)" -ForegroundColor Red
            $failCount++
        }
        
        Remove-Job -Job $job -Force
    } else {
        Write-Host "  [FAIL] TIMEOUT after ${TimeoutSeconds}s - FREEZING DETECTED!" -ForegroundColor Red
        Stop-Job -Job $job
        Remove-Job -Job $job -Force
        $failCount++
    }
    
    Write-Host ""
}

# Verify outputs exist
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Output File Verification" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$outputFiles = @('verify1.exe', 'verify2.exe', 'verify3.exe')
$outputCount = 0

foreach ($file in $outputFiles) {
    if (Test-Path $file) {
        $size = (Get-Item $file).Length
        Write-Host "[OK] $file exists (${size} bytes)" -ForegroundColor Green
        $outputCount++
        
        # Try to run it
        try {
            $proc = Start-Process -FilePath $file -Wait -PassThru -NoNewWindow -ErrorAction Stop
            Write-Host "  [OK] Executes successfully (exit code: $($proc.ExitCode))" -ForegroundColor Green
        } catch {
            Write-Host "  [WARN] Could not execute: $_" -ForegroundColor Yellow
        }
    } else {
        Write-Host "[FAIL] $file not created" -ForegroundColor Red
    }
}

Write-Host ""

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Freeze Tests:     $passCount passed, $failCount failed" -ForegroundColor $(if($failCount -eq 0){'Green'}else{'Red'})
Write-Host "Output Files:     $outputCount / $($outputFiles.Count) created" -ForegroundColor $(if($outputCount -eq $outputFiles.Count){'Green'}else{'Red'})
Write-Host ""

if ($failCount -eq 0 -and $outputCount -eq $outputFiles.Count) {
    Write-Host "[SUCCESS] NO FREEZING ISSUES DETECTED!" -ForegroundColor Green
    Write-Host "All scripts complete quickly without hanging" -ForegroundColor Green
    Write-Host ""
    
    # Cleanup
    Write-Host "Cleaning up test files..." -ForegroundColor Cyan
    Remove-Item verify*.exe -ErrorAction SilentlyContinue
    Write-Host "[OK] Cleanup complete" -ForegroundColor Green
    
    exit 0
} else {
    Write-Host "[FAILURE] Issues detected!" -ForegroundColor Red
    if ($failCount -gt 0) {
        Write-Host "  - $failCount script(s) froze or failed" -ForegroundColor Red
    }
    if ($outputCount -ne $outputFiles.Count) {
        Write-Host "  - Missing output files" -ForegroundColor Red
    }
    Write-Host ""
    exit 1
}

