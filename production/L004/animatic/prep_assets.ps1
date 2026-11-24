# prep_assets.ps1: лёгкие JPG-копии плейтов L004 для аниматика (по film/staging/plates/plates.json: новые GPT + взятые L001–L003)
# и двух 3D-заглушек (L002 colossus, L001 склад). Исходники не трогаем. tmp/ в .gitignore.
#   pwsh production/L004/animatic/prep_assets.ps1
$ErrorActionPreference = 'Stop'
$d = $PSScriptRoot; $L = Split-Path $d; $root = Split-Path (Split-Path $L)
$tmp = Join-Path $d 'tmp'; New-Item -ItemType Directory -Force $tmp | Out-Null
$pdir = Join-Path $L 'film/staging/plates'
$P = Get-Content (Join-Path $pdir 'plates.json') -Raw -Encoding utf8 | ConvertFrom-Json
$plates = @{}
foreach ($k in $P.PSObject.Properties.Name) { $f = $P.$k.file; $plates[[IO.Path]::GetFileNameWithoutExtension($f)] = [IO.Path]::GetFullPath((Join-Path $pdir $f)) }
$plates['bg_colossus_interior'] = Join-Path $root 'production/L002/assets/bg_colossus_interior.png'
$plates['bg_blocked_warehouse'] = Join-Path $root 'production/L001/assets/bg_blocked_warehouse.png'
foreach ($k in $plates.Keys) {
  $o = Join-Path $tmp "$k.jpg"
  if (-not (Test-Path $plates[$k])) { throw "нет плейта: $($plates[$k])" }
  if (-not (Test-Path $o)) { ffmpeg -v error -y -i $plates[$k] -vf 'scale=1920:1080:flags=lanczos' -q:v 3 $o }
}
"plates: $($plates.Count)"
