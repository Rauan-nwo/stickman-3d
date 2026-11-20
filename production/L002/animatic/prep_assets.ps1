# prep_assets.ps1: лёгкие JPG-копии плейтов L002 (1920x1080) в tmp/ — для сборки аниматика. Исходники не трогаем. tmp/ в .gitignore.
#   pwsh production/L002/animatic/prep_assets.ps1
$ErrorActionPreference = 'Stop'
$d = $PSScriptRoot; $L = Split-Path $d; $root = Split-Path (Split-Path $L)
$tmp = Join-Path $d 'tmp'; New-Item -ItemType Directory -Force $tmp | Out-Null
$plates = @{}
Get-ChildItem (Join-Path $L 'assets') -Filter 'bg_*.png' | ForEach-Object { $plates[$_.BaseName] = $_.FullName }
$plates['host_office'] = Join-Path $root 'production/longform/style-test/bg_host_office.png'    # L03 — кабинет ведущего (общий с L001)
foreach ($k in $plates.Keys) {
  $o = Join-Path $tmp "$k.jpg"
  if (-not (Test-Path $o)) { ffmpeg -v error -y -i $plates[$k] -vf 'scale=1920:1080:flags=lanczos' -q:v 3 $o }
}
"plates: $($plates.Count)"
