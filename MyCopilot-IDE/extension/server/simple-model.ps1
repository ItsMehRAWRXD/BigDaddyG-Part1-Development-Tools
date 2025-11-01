param(
    [Parameter(ValueFromRemainingArguments=$true)]
    [string[]]$Args,
    [Parameter(ValueFromPipeline=$true)]
    [string]$InputObject
)

$prefix = $InputObject
if (-not $prefix) { $prefix = ($Args -join ' ') }
$lines = ($prefix -split "`r?`n")
$last = if ($lines.Count -gt 0) { $lines[-1] } else { '' }

if ($last -match '\{$') { "$([Environment]::NewLine)}"; exit }
if ($last -match '\($') { ")"; exit }
if ($last -match ';\s*$') { ""; exit }

$token = ($last -split '\s+')[-1]
if ([string]::IsNullOrWhiteSpace($token)) { $token = '' }

$snippets = @(
    'function example() {\n  // TODO\n}';
    'if (condition) {\n  // ...\n}';
    'try {\n  // ...\n} catch (e) {\n  // ...\n}';
    'for (let i = 0; i < 10; i++) {\n  // ...\n}';
    'param([string]$name)\nWrite-Host "Hello $name"';
)

if ($token -match 'if|for|while|try|switch') {
    $snippets[1]
} elseif ($token -match 'function') {
    $snippets[0]
} elseif ($token -match 'param') {
    $snippets[-1]
} else {
    " // suggestion"
}
