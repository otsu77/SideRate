# SideRate

SideRate is a Chrome and Chromium browser extension that adds a discreet, approximate conversion beside prices as people browse. It preserves the merchant's original price so users can make decisions with both currencies in view.

> **Status:** early product foundation. It is installable as an unpacked extension and deliberately has no accounts, payments, or server-side user data yet.

## Why SideRate

People who live, travel, or buy across borders repeatedly make a mental exchange-rate calculation. SideRate makes that comparison immediate while keeping the original price, currency, and merchant context intact.

## Features

- Converts common currency symbols and ISO-4217 codes in visible web-page text.
- Lets the user choose a target currency and pause conversion from the toolbar popup.
- Retrieves reference rates from Frankfurter and caches them locally for 12 hours.
- Handles content added after the initial page load.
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

## Privacy and permissions

SideRate requires access to ordinary HTTP(S) pages in order to read visible price text and insert a local conversion badge. It does not send page text, URLs, shopping data, or personal data to SideRate or the rate provider. The only external request is for public exchange-rate data. Read the current [privacy statement](docs/privacy.md).

## Product direction

The first goal is to validate that people keep the extension enabled. The next product milestones are:

1. Test detection against a representative set of shopping, SaaS-pricing, travel, and booking sites.
2. Add onboarding, site controls, an allowlist, and better handling for ambiguous currency symbols.
3. Complete accessibility, store-listing, icon, and privacy-policy work for a Chrome Web Store release.
4. Only then evaluate optional account sync, premium features, teams, and billing.

## Limitations

Prices split across DOM nodes, rendered into images/canvas/PDFs, or expressed with ambiguous symbols may be missed. `$` is treated as USD by default. Exchange-rate estimates exclude card-network spreads, taxes, fees, and changes at checkout.

## Repository layout

```text
extension/   Manifest V3 extension source
demo/        Local page for manual verification
tests/       Unit tests for currency parsing and conversion
docs/        Architecture, privacy, and contribution documentation
```

## License

Private and proprietary. All rights reserved.

