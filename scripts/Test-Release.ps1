param([Parameter(Mandatory=$true)][ValidatePattern('^\d+\.\d+\.\d+$')][string]$Version)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dir = Join-Path $root "releases/v$Version"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$names = @("ai-search-new-tab-v$Version.zip","ai-search-new-tab-v$Version-unsigned.xpi")
$sums = Get-Content (Join-Path $dir 'SHA256SUMS.txt')
$hashes = @()
foreach ($name in $names) {
    $path = Join-Path $dir $name
    $hash = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash
    if (@($sums | Where-Object { $_ -match ('^'+$hash+'\s+\*?'+[regex]::Escape($name)+'$') }).Count -ne 1) { throw "Checksum mismatch: $name" }
    $hashes += $hash
    $zip = [IO.Compression.ZipFile]::OpenRead($path)
    try {
        $entry = $zip.GetEntry('manifest.json')
        if (-not $entry) { throw 'Missing manifest' }
        $reader = New-Object IO.StreamReader($entry.Open())
        try { $manifest = $reader.ReadToEnd() | ConvertFrom-Json } finally { $reader.Dispose() }
        if ($manifest.version -ne $Version) { throw 'Manifest version mismatch' }
        foreach ($entry in $zip.Entries) {
            if ($entry.FullName -match '(^[/\\]|^[A-Za-z]:|(^|[/\\])\.\.([/\\]|$))') { throw 'Unsafe archive path' }
        }
        $requiredFiles = @('app.js','index.html','style.css')
        if ([version]$Version -ge [version]'1.7.0') { $requiredFiles += 'core.js' }
        foreach ($required in $requiredFiles) {
            if (-not $zip.GetEntry($required)) { throw "Missing $required" }
        }
    } finally { $zip.Dispose() }
}
if ($hashes[0] -ne $hashes[1]) { throw 'ZIP and XPI differ' }
Write-Host "Package checks passed: $Version"
