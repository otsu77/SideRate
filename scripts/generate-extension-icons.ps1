param(
  [string]$Source = (Join-Path $PSScriptRoot "..\brand\logo-source.png"),
  [string]$PalettePath
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$sourcePath = (Resolve-Path -LiteralPath $Source).Path
$iconDirectory = Join-Path $PSScriptRoot "..\extension\icons"
$logoPath = Join-Path $iconDirectory "siderate-logo.png"
$palette = if ($PalettePath) { Get-Content -Raw -LiteralPath $PalettePath | ConvertFrom-Json } else { $null }

if ($palette -and $palette.hueShiftDegrees -ne 0) {
  $original = [System.Drawing.Image]::FromFile($sourcePath)
  $recolored = [System.Drawing.Bitmap]::new($original.Width, $original.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $drawing = [System.Drawing.Graphics]::FromImage($recolored)
  $attributes = [System.Drawing.Imaging.ImageAttributes]::new()
  try {
    $m = $palette.logoMatrix
    $matrix = [single[][]]@(
      [single[]]@($m[0][0], $m[1][0], $m[2][0], 0, 0),
      [single[]]@($m[0][1], $m[1][1], $m[2][1], 0, 0),
      [single[]]@($m[0][2], $m[1][2], $m[2][2], 0, 0),
      [single[]]@(0, 0, 0, 1, 0),
      [single[]]@(0, 0, 0, 0, 1)
    )
    $attributes.SetColorMatrix([System.Drawing.Imaging.ColorMatrix]::new($matrix))
    $drawing.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    $drawing.DrawImage($original, [System.Drawing.Rectangle]::new(0, 0, $original.Width, $original.Height), 0, 0, $original.Width, $original.Height, [System.Drawing.GraphicsUnit]::Pixel, $attributes)
    $recolored.Save($logoPath, [System.Drawing.Imaging.ImageFormat]::Png)
  } finally {
    $attributes.Dispose()
    $drawing.Dispose()
    $recolored.Dispose()
    $original.Dispose()
  }
} elseif ($sourcePath -ne [System.IO.Path]::GetFullPath($logoPath)) {
  Copy-Item -LiteralPath $sourcePath -Destination $logoPath -Force
}
$sourceImage = [System.Drawing.Image]::FromFile($logoPath)

try {
  foreach ($size in 16, 48, 128) {
    $bitmap = [System.Drawing.Bitmap]::new($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.Clear([System.Drawing.Color]::Transparent)
      $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.DrawImage($sourceImage, [System.Drawing.Rectangle]::new(0, 0, $size, $size))
      $bitmap.Save((Join-Path $iconDirectory "icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $graphics.Dispose()
      $bitmap.Dispose()
    }
  }
} finally {
  $sourceImage.Dispose()
}
