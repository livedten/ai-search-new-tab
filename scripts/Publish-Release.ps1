param([Parameter(Mandatory=$true)][ValidatePattern('^\d+\.\d+\.\d+$')][string]$Version,[switch]$RightsAndAuditApproved)
$ErrorActionPreference = 'Stop'
if (-not $RightsAndAuditApproved) { throw 'Explicit rights and audit approval required' }
$root = Split-Path $PSScriptRoot -Parent
$repo = 'livedten/ai-search-new-tab'
& (Join-Path $PSScriptRoot 'Test-Release.ps1') -Version $Version
$dir = Join-Path $root "releases/v$Version"
$provenance = Get-Content (Join-Path $dir 'build-provenance.json') -Raw | ConvertFrom-Json
$tag = "v$Version"
# Require an existing remote tag pointing at the exact build commit.
$remote = @(git -C $root ls-remote origin "refs/tags/$tag" "refs/tags/$tag^{}")
if ($LASTEXITCODE -ne 0 -or -not $remote) { throw 'Remote tag missing' }
$peeled = @($remote | Where-Object { $_ -match '\^\{\}$' })
if ($peeled.Count) { $target = ($peeled[0] -split '\s+')[0] } else { $target = ($remote[0] -split '\s+')[0] }
if ($target -ne $provenance.headSha) { throw 'Tag does not match build commit' }
gh release create $tag (Join-Path $dir "ai-search-new-tab-v$Version.zip") (Join-Path $dir "ai-search-new-tab-v$Version-unsigned.xpi") (Join-Path $dir 'SHA256SUMS.txt') --repo $repo --verify-tag --draft --title "AI Search New Tab $tag" --generate-notes
if ($LASTEXITCODE -ne 0) { throw 'Draft creation failed' }
