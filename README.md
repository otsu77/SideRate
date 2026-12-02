# SideRate

SideRate is a Chrome and Chromium browser extension that adds a discreet, approximate conversion beside prices as people browse. It preserves the merchant's original price so users can make decisions with both currencies in view.

> **Status:** early product foundation. It is installable as an unpacked extension and deliberately has no accounts, payments, or server-side user data yet.

## Demo

The same [Steam purchase page for Stardew Valley](https://store.steampowered.com/app/413150/Stardew_Valley/) with SideRate off and on.

| Without SideRate | With SideRate |
| --- | --- |
| [![Steam showing the original US dollar prices for Stardew Valley and its soundtrack](docs/images/steam-without-siderate.png)](docs/images/steam-without-siderate.png) | [![The same Steam prices with SideRate’s estimated Thai baht conversions beside them](docs/images/steam-with-siderate.png)](docs/images/steam-with-siderate.png) |

To try it yourself, [load the extension and open the local demo](#install-locally). Choose a currency and click **Show another price** to see SideRate convert a price added after the page loads.

## Why SideRate

People who live, travel, or buy across borders repeatedly make a mental exchange-rate calculation. SideRate makes that comparison immediate while keeping the original price, currency, and merchant context intact.

## Features

- Converts common currency symbols and ISO-4217 codes in visible web-page text.
- Lets the user choose any currency returned by the current rate feed, choose what an ambiguous dollar symbol means, and pause conversion from the toolbar popup.
- Retrieves reference rates from Frankfurter and caches them locally for one hour.
- Handles content added after the initial page load.
- Lets you disable conversion or choose a dollar interpretation for the current site.
- Gives first-time users a brief setup note about currency preferences, refresh timing, and estimate limits.
- Sends no browsing content to the exchange-rate provider.

## Install locally

1. Clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode**.
4. Select **Load unpacked** and choose the [extension](extension) directory.
5. Open the SideRate toolbar popup, select a currency, and ensure conversion is enabled.
6. For a predictable local page, run `python -m http.server 8000` and open `http://localhost:8000/demo/`.

Reload the unpacked extension after modifying files in `extension/`.

## Development

This project intentionally has no runtime dependency or build step. It uses Node's built-in test runner.

```powershell
npm test
```

Run the test suite before each commit. See [CONTRIBUTING.md](CONTRIBUTING.md) for expectations and [the architecture guide](docs/architecture.md) for the extension design.

For manual browser checks, use the representative [price fixtures](demo/fixtures/README.md) for SaaS, shopping, travel, and booking layouts.

### Changing brand colors

Edit [brand/palette.json](brand/palette.json). `hueShiftDegrees` shifts the popup, conversion badges, demo, SR logo, toolbar icons, and promo colors together; `0` restores the base palette. You can also adjust the named colors for each surface and for the popup's light and dark themes.

```powershell
npm run brand
npm run brand:check
```

The rebuild checks important text contrast, uses the approved cobalt SR artwork in `brand/logo-source.png`, and updates the color metadata in [DESIGN.md](DESIGN.md). The previous forest-green master is preserved in `brand/logo-source-forest.png`. Do not edit generated palette CSS files directly. Reload the extension and any test pages after rebuilding.

Run `npm run brand:store` to rebuild everything and refresh the real 1280 x 800 store screenshot. It starts and stops its own local demo server and uses Microsoft Edge plus the current exchange-rate feed. On a different Edge installation, set `SIDERATE_EDGE_PATH` to the browser executable. Repackage the extension after a color change with `powershell -ExecutionPolicy Bypass -File scripts/package-extension.ps1`.

## Privacy and permissions

SideRate requires access to ordinary HTTP(S) pages in order to read visible price text and insert a local conversion badge. It does not send page text, URLs, shopping data, or personal data to SideRate or the rate provider. The only external request is for public exchange-rate data. Read the current [privacy statement](https://otsu77.github.io/SideRate-legal/privacy/).

For privacy or support questions, email [siderate.app@gmail.com](mailto:siderate.app@gmail.com).

## Product direction

The first goal is to validate that people keep the extension enabled. The next product milestones are:

1. Maintain the SaaS, shopping, travel, and booking fixtures, then validate newly discovered price patterns against them.
2. Add an optional allowlist and broader site-specific rules for ambiguous currency symbols.
3. Complete accessibility, store-listing, icon, and privacy-policy work for a Chrome Web Store release.
4. Only then evaluate optional account sync, premium features, teams, and billing.

## Limitations

Prices rendered into images, canvas, or PDFs may be missed. For pages that use `$`, choose its intended currency in the toolbar popup. Exchange-rate estimates exclude card-network spreads, taxes, fees, and changes at checkout.

## Repository layout

```text
extension/   Manifest V3 extension source
brand/       Editable palette and original SR logo
scripts/     Brand generation, browser checks, and packaging
demo/        Local page for manual verification
tests/       Unit tests for currency parsing and conversion
docs/        Architecture, privacy, and contribution documentation
```

## License

Private and proprietary. All rights reserved.

