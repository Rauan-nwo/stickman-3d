# prep_assets.ps1: лёгкие JPG-копии плейтов L005 для аниматика (staging/plates/plates.json: без слоёв параллакса — у них альфа, они остаются PNG)
# и проверочные кадры 3D-derricks (scenes/derricks/out). Исходники не трогаем. tmp/ в .gitignore.
#   pwsh production/L005/animatic/prep_assets.ps1
$ErrorActionPreference = 'Stop'
$d = $PSScriptRoot; $L = Split-Path $d
$tmp = Join-Path $d 'tmp'; New-Item -ItemType Directory -Force $tmp | Out-Null
$pdir = Join-Path $L 'film/staging/plates'
$P = Get-Content (Join-Path $pdir 'plates.json') -Raw -Encoding utf8 | ConvertFrom-Json
$n = 0
foreach ($k in $P.PSObject.Properties.Name) {
  $src = [IO.Path]::GetFullPath((Join-Path $pdir $P.$k.file)); $files = @($src)
  $night = $src -replace '\.png$', '_night.png'; if (Test-Path $night) { $files += $night }
  $empty = $src -replace '\.png$', '_empty.png'; if (Test-Path $empty) { $files += $empty }
  foreach ($f in $files) { $o = Join-Path $tmp ('pl_' + [IO.Path]::GetFileNameWithoutExtension($f) + '.jpg')
    if (-not (Test-Path $o)) { ffmpeg -v error -y -i $f -q:v 3 $o }; $n++ }
}
foreach ($k in '0015', '0150', '0285') { $o = Join-Path $tmp "der_$k.jpg"; if (-not (Test-Path $o)) { ffmpeg -v error -y -i (Join-Path $L "scenes/derricks/out/s-$k.jpg") -vf 'scale=1920:1080:flags=lanczos' -q:v 3 $o } }
"plates: $n + derricks 3"
