param([Parameter(Mandatory=$true)][long]$RunId)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$repo = 'livedten/ai-search-new-tab'
$run = gh run view $RunId --repo $repo --json conclusion,headSha,workflowName | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or $run.conclusion -ne 'success' -or $run.workflowName -ne 'Build unsigned candidate') { throw 'Expected a successful candidate build' }
$version = (Get-Content (Join-Path $root 'src/manifest.json') -Raw | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid version' }
$dir = Join-Path $root "releases/v$version"
if (Test-Path $dir) { throw "Destination already exists: $dir" }
New-Item -ItemType Directory -Path $dir | Out-Null
gh run download $RunId --repo $repo --name unsigned-candidate --dir $dir
if ($LASTEXITCODE -ne 0) { throw 'Download failed; inspect destination before retrying' }
& (Join-Path $PSScriptRoot 'Test-Release.ps1') -Version $version
$run | ConvertTo-Json | Set-Content (Join-Path $dir 'build-provenance.json') -Encoding UTF8
