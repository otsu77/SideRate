param(
  [string]$OutputDirectory = (Join-Path $PSScriptRoot "..\store-assets")
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$projectRoot = Split-Path -Parent $PSScriptRoot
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
  $background = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#0D1512"))
  $graphics.FillRectangle($background, 0, 0, 440, 280)
  $background.Dispose()

  $halo = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(42, 101, 201, 143))
  $graphics.FillEllipse($halo, 253, -112, 310, 310)
  $graphics.FillEllipse($halo, -136, 184, 270, 270)
  $halo.Dispose()

  $panel = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#17241C"))
  $graphics.FillRectangle($panel, 32, 32, 376, 216)
  $panel.Dispose()

  $border = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml("#35523F"), 1)
  $graphics.DrawRectangle($border, 32, 32, 376, 216)
  $border.Dispose()

  $logo = [System.Drawing.Image]::FromFile($logoPath)
  try {
    $graphics.DrawImage($logo, 58, 58, 76, 76)
  } finally {
    $logo.Dispose()
  }

  $brandFont = [System.Drawing.Font]::new("Segoe UI", 20, [System.Drawing.FontStyle]::Bold)
  $headlineFont = [System.Drawing.Font]::new("Segoe UI", 23, [System.Drawing.FontStyle]::Bold)
  $bodyFont = [System.Drawing.Font]::new("Segoe UI", 11, [System.Drawing.FontStyle]::Regular)
  $brandBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#B9F3D3"))
  $headlineBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#F4F7F4"))
  $bodyBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml("#AAC1B1"))

  try {
    $graphics.DrawString("SideRate", $brandFont, $brandBrush, 151, 62)
    $graphics.DrawString("Prices in your currency", $headlineFont, $headlineBrush, 58, 158)
    $graphics.DrawString("See an approximate conversion beside", $bodyFont, $bodyBrush, 58, 199)
    $graphics.DrawString("the original price.", $bodyFont, $bodyBrush, 58, 218)
  } finally {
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
