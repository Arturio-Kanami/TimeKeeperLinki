$ErrorActionPreference = "Stop"

$output = "C:\mtt-release"

if (Test-Path -LiteralPath $output) {
  Remove-Item -LiteralPath $output -Recurse -Force
}

$env:ELECTRON_MIRROR = "https://npmmirror.com/mirrors/electron/"

npx electron-builder --win --publish=never --config.directories.output=$output

Write-Host "Installer and portable executables created in:"
Write-Host $output
