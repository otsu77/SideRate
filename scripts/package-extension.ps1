param(
  [string]$OutputDirectory = (Join-Path $PSScriptRoot "..\release")
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$extensionRoot = Join-Path $projectRoot "extension"
$manifestPath = Join-Path $extensionRoot "manifest.json"

if (-not (Test-Path -LiteralPath $manifestPath)) {
  throw "The extension manifest was not found at $manifestPath"
}

$manifest = Get-Content -Raw -LiteralPath $manifestPath | ConvertFrom-Json
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$packagePath = Join-Path $OutputDirectory ("SideRate-{0}.zip" -f $manifest.version)

Compress-Archive -Path (Join-Path $extensionRoot "*") -DestinationPath $packagePath -Force

$archive = [System.IO.Compression.ZipFile]::OpenRead($packagePath)
try {
  $entries = $archive.Entries.FullName
  if ($entries -notcontains "manifest.json") {
    throw "The package does not contain manifest.json"
  }
  if ($entries | Where-Object { $_ -match "(^|/)(\.git|node_modules|tests|docs|store-assets|scripts)/|(^|/)(README\.md|CHROMEWEBSTORE\.md)$" }) {
    throw "The package contains files outside the extension runtime"
  }
} finally {
  $archive.Dispose()
}

$size = (Get-Item -LiteralPath $packagePath).Length
Write-Output "Created $packagePath ($size bytes)"
