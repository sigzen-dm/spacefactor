# Runs the Space Factor site on http://localhost:3000
# Usage:  .\start.ps1          (build and start the production server)
#         .\start.ps1 dev      (development server with hot reload)
#
# This machine's default `npm` shim (C:\nvm4w) is broken ("Could not determine Node.js install directory"),
# so this script puts the working Node install first on PATH.

param([string]$Mode = "prod")

$node = "C:\Program Files\nodejs"
if (-not (Test-Path "$node\node.exe")) { $node = Split-Path (Get-Command node).Source }
$env:PATH = "$node;$env:PATH"
$env:NEXT_TELEMETRY_DISABLED = "1"
Set-Location $PSScriptRoot

if (-not (Test-Path "node_modules")) { & "$node\npm.cmd" install --no-audit --no-fund }

if ($Mode -eq "dev") {
  & "$node\npm.cmd" run dev
} else {
  & "$node\npm.cmd" run build
  if ($LASTEXITCODE -eq 0) { & "$node\npm.cmd" run start }
}
