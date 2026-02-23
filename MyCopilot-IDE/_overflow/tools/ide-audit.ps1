param(
    [string]$Root = "D:\MyCopilot-IDE",
    [switch]$Json
)
Set-StrictMode -Off
$ErrorActionPreference = 'SilentlyContinue'
Set-Location $Root

$issues = @()

function Add-Issue($Path, $Line, $Rule, $Message, $Severity='warn') {
    $issues += [pscustomobject]@{ path=$Path; line=$Line; rule=$Rule; message=$Message; severity=$Severity }
}

# 1) TODO/FIXME markers
Get-ChildItem -Recurse -File -Include *.js,*.ts,*.json,*.html,*.css,*.ps1,*.psm1,*.md |
Select-String -Pattern 'TODO|FIXME|BUG|HACK|XXX|TBD' -AllMatches |
ForEach-Object {
    Add-Issue $_.Path $_.LineNumber 'marker' ($_.Line.Trim()) 'info'
}

# 2) HTML script tag balance and adapter presence
Get-ChildItem -Recurse -File -Include *.html | ForEach-Object {
    $c = Get-Content $_.FullName -Raw
    $open = [regex]::Matches($c,'<script[^>]*>').Count
    $close= [regex]::Matches($c,'</script>').Count
    if ($open -ne $close) {
        Add-Issue $_.FullName 0 'html.script_balance' "script tags open=$open close=$close" 'error'
    }
    if ($c -match 'settings-panel.js' -or $c -match 'settings-manager.js') {
        if ($c -notmatch 'settings-adapter.js') {
            Add-Issue $_.FullName 0 'settings.adapter.missing' "settings-adapter.js not included after settings scripts" 'warn'
        }
    }
}

# 3) electron-main.js checks
if (Test-Path 'electron-main.js') {
    $em = Get-Content 'electron-main.js' -Raw
    if ($em -notmatch 'disableHardwareAcceleration' -or ($em -match 'app.whenReady().*disableHardwareAcceleration' -im)) {
        Add-Issue 'electron-main.js' 1 'electron.gpu.order' 'app.disableHardwareAcceleration() must be set before app.whenReady()' 'error'
    }
    if ($em -notmatch 'ipcMain.handle\(\s*[''"]get-workspace-path[''"]') {
        Add-Issue 'electron-main.js' 1 'ipc.missing.get-workspace-path' 'No handler registered for get-workspace-path' 'error'
    }
    if ($em -match 'gpu-process-crashed') {
        Add-Issue 'electron-main.js' 1 'electron.deprecated' 'gpu-process-crashed event is deprecated; use child-process-gone' 'warn'
    }
}

# 4) package.json sanity
if (Test-Path 'package.json') {
    $pkg = Get-Content 'package.json' -Raw | ConvertFrom-Json
    if (-not $pkg.main -or $pkg.main -ne 'electron-main.js') {
        Add-Issue 'package.json' 1 'pkg.main' 'Set "main": "electron-main.js"' 'warn'
    }
    if ($pkg.type -eq 'module') {
        Add-Issue 'package.json' 1 'pkg.modules' 'Remove "type": "module" to avoid require() issues' 'warn'
    }
    if (-not $pkg.scripts.start -or $pkg.scripts.start -notmatch 'electron') {
        Add-Issue 'package.json' 1 'pkg.scripts.start' 'Add "start": "electron ."' 'warn'
    }
}

# 5) Extension manager deps
if (Test-Path 'extension-manager.js') {
    $emgr = Get-Content 'extension-manager.js' -Raw
    if ($emgr -match 'require\([''"]jszip[''"])' -and -not (Get-Content package.json -Raw | Select-String -Quiet 'jszip')) {
        Add-Issue 'extension-manager.js' 1 'deps.jszip' 'Add "jszip" to dependencies or remove usage' 'warn'
    }
    if ($emgr -match 'require\([''"]glob[''"])' -and -not (Get-Content package.json -Raw | Select-String -Quiet 'glob')) {
        Add-Issue 'extension-manager.js' 1 'deps.glob' 'Add "glob" to dependencies or remove usage' 'warn'
    }
}

if ($Json) {
    $issues | ConvertTo-Json -Depth 5
} else {
    $issues | Sort-Object severity, rule, path, line |
    Format-Table severity,rule,path,line,message -AutoSize
    "`nTotal issues: $($issues.Count)"
}