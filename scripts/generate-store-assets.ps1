param(
  [string]$OutputDirectory = (Join-Path $PSScriptRoot "..\store-assets"),
  [string]$PalettePath = (Join-Path $PSScriptRoot "..\brand\palette.json")
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$projectRoot = Split-Path -Parent $PSScriptRoot
$colors = (Get-Content -Raw -LiteralPath $PalettePath | ConvertFrom-Json).promo
$logoPath = Join-Path $projectRoot "extension\icons\siderate-logo.png"
$outputPath = Join-Path $OutputDirectory "siderate-promo-440x280.png"

if (-not (Test-Path -LiteralPath $logoPath)) {
  throw "The SideRate logo was not found at $logoPath"
}

New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

$bitmap = [System.Drawing.Bitmap]::new(440, 280)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

try {
  $background = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($colors.canvas))
  $graphics.FillRectangle($background, 0, 0, 440, 280)
  $background.Dispose()

  $halo = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(42, [System.Drawing.ColorTranslator]::FromHtml($colors.halo)))
  $graphics.FillEllipse($halo, 253, -112, 310, 310)
  $graphics.FillEllipse($halo, -136, 184, 270, 270)
  $halo.Dispose()

  $panel = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($colors.surface))
  $graphics.FillRectangle($panel, 32, 32, 376, 216)
  $panel.Dispose()

  $border = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml($colors.border), 1)
  $graphics.DrawRectangle($border, 32, 32, 376, 216)
  $border.Dispose()

  $brandFont = [System.Drawing.Font]::new("Segoe UI", 20, [System.Drawing.FontStyle]::Bold)
  $headlineFont = [System.Drawing.Font]::new("Segoe UI", 21, [System.Drawing.FontStyle]::Bold)
  $bodyFont = [System.Drawing.Font]::new("Segoe UI", 11, [System.Drawing.FontStyle]::Regular)
  $brandBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($colors.brand))
  $headlineBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($colors.ink))
  $bodyBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($colors.muted))
  $format = [System.Drawing.StringFormat]::GenericTypographic.Clone()
  $logo = [System.Drawing.Bitmap]::new($logoPath)

  try {
    $brandSize = $graphics.MeasureString("SideRate", $brandFont, 1000, $format)
    $headlineSize = $graphics.MeasureString("Prices in your currency", $headlineFont, 1000, $format)
    $bodySize = $graphics.MeasureString("See an approximate conversion beside", $bodyFont, 1000, $format)
    $lastLineSize = $graphics.MeasureString("the original price", $bodyFont, 1000, $format)
    $logoSize = 64
    $brandTop = 76
    $gap = 16
    $brandWidth = $logoSize + $gap + $brandSize.Width
    $brandLeft = ($bitmap.Width - $brandWidth) / 2
    $textLeft = ($bitmap.Width - $headlineSize.Width) / 2
    if ($textLeft -lt 56 -or $bodySize.Width -gt $headlineSize.Width) {
      throw "Promo text exceeds its balanced content margins."
    }
    # Ignore transparent master-image padding when centering the visible lockup.
    $middleX = [int]($logo.Width / 2)
    $middleY = [int]($logo.Height / 2)
    $left = 0; $right = $logo.Width - 1; $top = 0; $bottom = $logo.Height - 1
    while ($logo.GetPixel($left, $middleY).A -lt 128) { $left++ }
    while ($logo.GetPixel($right, $middleY).A -lt 128) { $right-- }
    while ($logo.GetPixel($middleX, $top).A -lt 128) { $top++ }
    while ($logo.GetPixel($middleX, $bottom).A -lt 128) { $bottom-- }
    $destination = [System.Drawing.RectangleF]::new($brandLeft, $brandTop, $logoSize, $logoSize)
    $source = [System.Drawing.RectangleF]::new($left, $top, $right - $left + 1, $bottom - $top + 1)
    $graphics.DrawImage($logo, $destination, $source, [System.Drawing.GraphicsUnit]::Pixel)
    $graphics.DrawString("SideRate", $brandFont, $brandBrush, [System.Drawing.PointF]::new($brandLeft + $logoSize + $gap, $brandTop + ($logoSize - $brandSize.Height) / 2), $format)
    $graphics.DrawString("Prices in your currency", $headlineFont, $headlineBrush, [System.Drawing.PointF]::new($textLeft, 156), $format)
    $graphics.DrawString("See an approximate conversion beside", $bodyFont, $bodyBrush, [System.Drawing.PointF]::new(($bitmap.Width - $bodySize.Width) / 2, 197), $format)
    $graphics.DrawString("the original price", $bodyFont, $bodyBrush, [System.Drawing.PointF]::new(($bitmap.Width - $lastLineSize.Width) / 2, 216), $format)
    Write-Output ("Promo layout: header side margins {0:N1}px; text side margins {1:N1}px." -f $brandLeft, $textLeft)
  } finally {
    $logo.Dispose()
    $format.Dispose()
    $brandFont.Dispose()
    $headlineFont.Dispose()
    $bodyFont.Dispose()
    $brandBrush.Dispose()
    $headlineBrush.Dispose()
    $bodyBrush.Dispose()
  }

  $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Output "Created $outputPath"
} finally {
  $graphics.Dispose()
  $bitmap.Dispose()
}
