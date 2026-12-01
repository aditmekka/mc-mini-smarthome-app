# Builds firmware/<slug>.hex from the generated .ino sketches.
# Only demos that have a .ino can be built. Demos 12 and 13 exist only as .sb3.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$cli  = Join-Path $root 'tools\arduino-cli.exe'

$env:ARDUINO_DIRECTORIES_DATA      = Join-Path $root 'tools\arduino-data'
$env:ARDUINO_DIRECTORIES_DOWNLOADS = Join-Path $root 'tools\arduino-downloads'
$env:ARDUINO_DIRECTORIES_USER      = Join-Path $root 'tools\arduino-user'

# The compiler cannot create files in the system temp folder here, so it gets one
# inside the project. Same reason the build cache is redirected below.
$tempDir = Join-Path $root 'build\tmp'
New-Item -ItemType Directory -Force -Path $tempDir | Out-Null
$env:TEMP = $tempDir
$env:TMP  = $tempDir

$fqbn      = 'arduino:avr:uno'
$buildRoot = Join-Path $root 'build\firmware-src'
$outDir    = Join-Path $root 'firmware'

New-Item -ItemType Directory -Force -Path $buildRoot, $outDir | Out-Null

# Demo 06 and 10 were generated with the DHT11 on pin 17, which does not exist
# on an Uno. The bench wiring puts the DHT11 on A3, so the build copies use A3.
# The original .ino files are never modified.
$pinFix = @{
  '06_dht11_hot_alert_blinks'        = 17
  '10_lcd_dht11_temperature_zone'    = 17
}

$sketchesDir = Join-Path $root 'originals\sketches'

$sketches = Get-ChildItem -Path $sketchesDir -Directory |
  Where-Object { $_.Name -match '^\d\d_' } |
  ForEach-Object {
    $ino = Get-ChildItem -Path $_.FullName -Filter '*.ino' | Select-Object -First 1
    if ($ino) { [pscustomobject]@{ Slug = $_.Name; Ino = $ino.FullName } }
  }

if (-not $sketches) { throw 'No sketches found.' }

$results = foreach ($s in $sketches) {
  $srcDir = Join-Path $buildRoot $s.Slug
  $inoName = Split-Path -Leaf $s.Ino
  New-Item -ItemType Directory -Force -Path $srcDir | Out-Null

  $code = Get-Content -Path $s.Ino -Raw
  $patched = $false
  if ($pinFix.ContainsKey($s.Slug)) {
    $before = $code
    $code = $code -replace 'DHTPIN_17\s+17', 'DHTPIN_17 A3'
    $patched = ($code -ne $before)
  }
  # PictoBlox calls begin() with no arguments. The library on this machine needs the size.
  $code = $code -replace 'lcd16x2\.begin\(\)', 'lcd16x2.begin(16, 2)'

  # A BOM before the first #include confuses the Arduino preprocessor.
  [System.IO.File]::WriteAllText((Join-Path $srcDir $inoName), $code, (New-Object System.Text.UTF8Encoding($false)))

  $hex = Join-Path $outDir "$($s.Slug).hex"
  # --build-path keeps the build cache inside the project, since the default one under
  # %LOCALAPPDATA%\arduino is outside the sandbox.
  $cache = Join-Path $srcDir 'build'
  $previous = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $log = & $cli compile --fqbn $fqbn --warnings none --build-path $cache --output-dir $srcDir $srcDir 2>&1
  $exit = $LASTEXITCODE
  $ErrorActionPreference = $previous
  $ok = ($exit -eq 0)

  if ($ok) {
    $built = Join-Path $srcDir "$($s.Slug).ino.hex"
    if (-not (Test-Path $built)) { $built = Get-ChildItem $srcDir -Filter '*.hex' | Select-Object -First 1 -ExpandProperty FullName }
    Copy-Item $built $hex -Force
  } else {
    Write-Host "FAILED: $($s.Slug)" -ForegroundColor Red
    $log | Select-Object -Last 12 | ForEach-Object { Write-Host "  $_" }
  }

  [pscustomobject]@{
    Slug     = $s.Slug
    Built    = $ok
    Bytes    = if ($ok) { (Get-Item $hex).Length } else { 0 }
    PinFixed = $patched
  }
}

$results | Format-Table -AutoSize

$built = @($results | Where-Object Built).Count
$total = @($results).Count
Write-Host "`nBuilt $built of $total sketches."
if ($built -ne $total) { exit 1 }
