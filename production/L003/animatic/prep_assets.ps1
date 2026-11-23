# prep_assets.ps1: лёгкие JPG-копии плейтов-ЗАГЛУШЕК для аниматика L003 (своих плейтов у L003 ещё нет — assets_needed.md).
# Берутся готовые плейты L001/L002 (исходники не трогаем). tmp/ в .gitignore.
#   pwsh production/L003/animatic/prep_assets.ps1
$ErrorActionPreference = 'Stop'
$d = $PSScriptRoot; $L = Split-Path $d; $root = Split-Path (Split-Path $L)
$tmp = Join-Path $d 'tmp'; New-Item -ItemType Directory -Force $tmp | Out-Null
$a1 = Join-Path $root 'production/L001/assets'; $a2 = Join-Path $root 'production/L002/assets'
$plates = @{}
foreach ($k in 'bg_nvidia_ceo_office','bg_nvidia_office_dry','bg_washington_office','bg_newsroom','bg_megaspeed_office','bg_diner_booth','bg_desk_dennys_top',
               'bg_event_hall','bg_relatives_porch','bg_washington_cold','bg_dennys_dishpit','bg_event_hall_reverse','bg_huang_hall','bg_nvidia_office_reverse','bg_blocked_warehouse') { $plates[$k] = Join-Path $a1 "$k.png" }
foreach ($k in 'bg_spacex_boardroom','bg_meeting_room','bg_openai_2015_office','bg_trading_floor','bg_courtroom','bg_cnbc_set','bg_anthropic_2021_tiny',
               'bg_altman_window','bg_tv_studio_2023','bg_boxing_gym','bg_dealbook_stage','bg_colossus_interior') { $plates[$k] = Join-Path $a2 "$k.png" }
$plates['bg_restaurant_v2'] = Join-Path $root 'production/longform/style-test/bg_restaurant_v2.png'
foreach ($k in $plates.Keys) {
  $o = Join-Path $tmp "$k.jpg"
  if (-not (Test-Path $plates[$k])) { throw "нет плейта: $($plates[$k])" }
  if (-not (Test-Path $o)) { ffmpeg -v error -y -i $plates[$k] -vf 'scale=1920:1080:flags=lanczos' -q:v 3 $o }
}
"plates: $($plates.Count)"
