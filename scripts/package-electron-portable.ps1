$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$electronDist = Join-Path $root "node_modules\electron\dist"
$dist = Join-Path $root "dist"
$electronMain = Join-Path $root "electron\main.cjs"
$packageJson = Join-Path $root "package.json"
$outputRoot = Join-Path $root "release"
$appRoot = Join-Path $outputRoot "minimal-time-tool-portable"
$resourcesApp = Join-Path $appRoot "resources\app"

if (!(Test-Path -LiteralPath $electronDist)) {
  throw "Electron runtime not found: $electronDist"
}

if (!(Test-Path -LiteralPath $dist)) {
  throw "Vite dist not found. Run npm run build first."
}

if (Test-Path -LiteralPath $appRoot) {
  Remove-Item -LiteralPath $appRoot -Recurse -Force
}

New-Item -ItemType Directory -Force -Path $resourcesApp | Out-Null

Copy-Item -Path (Join-Path $electronDist "*") -Destination $appRoot -Recurse -Force
Copy-Item -LiteralPath $dist -Destination (Join-Path $resourcesApp "dist") -Recurse -Force
New-Item -ItemType Directory -Force -Path (Join-Path $resourcesApp "electron") | Out-Null
Copy-Item -LiteralPath $electronMain -Destination (Join-Path $resourcesApp "electron\main.cjs") -Force
Copy-Item -LiteralPath $packageJson -Destination (Join-Path $resourcesApp "package.json") -Force

$sourceExe = Join-Path $appRoot "electron.exe"
$targetExe = Join-Path $appRoot "MinimalTimeTool.exe"
if (Test-Path -LiteralPath $targetExe) {
  Remove-Item -LiteralPath $targetExe -Force
}
Rename-Item -LiteralPath $sourceExe -NewName "MinimalTimeTool.exe"

Write-Host "Portable desktop app created:"
Write-Host $targetExe
