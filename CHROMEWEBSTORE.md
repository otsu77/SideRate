# Chrome Web Store Listing: SideRate

Last updated: 2026-09-30

## Store Listing

Extension name: SideRate - prices in your currency

Short description: Shows approximate prices in your chosen currency beside prices you see while browsing.

Detailed description:

SideRate shows an approximate conversion beside prices on the websites you visit, while keeping each merchant's original price visible.

Choose your preferred currency, set how SideRate should interpret an ambiguous dollar symbol, and turn conversion off for a particular site when needed. SideRate notices many prices that appear after a page first loads.

To get started, open the SideRate toolbar button, choose your currency, and leave conversion enabled. For pages that use a dollar symbol, you can choose the intended currency globally or only for that site.

SideRate processes visible page text locally to find price strings. It does not send browsing content, purchase data, or personal information to the exchange-rate provider. Conversion estimates use public reference rates and may differ from final checkout prices because of fees, taxes, or merchant rates.

Category: Shopping

Single purpose: Show approximate conversions in a user-selected currency beside visible web prices.

Primary language: English

## Graphics and Assets

| Asset | Dimensions | Status | Filename |
|---|---:|---|---|
| Store icon | 128 x 128 PNG | Ready | extension/icons/icon-128.png |
| Screenshot 1 | 1280 x 800 PNG | Ready | store-assets/siderate-prices-1280x800.png |
| Screenshot 2 | 1280 x 800 or 640 x 400 | Not created | |
| Screenshot 3 | 1280 x 800 or 640 x 400 | Not created | |
| Small promo tile | 440 x 280 PNG | Ready | store-assets/siderate-promo-440x280.png |

Screenshot notes:

- Screenshot 1 shows the real SideRate demo with three visible conversion badges.
- The approved cobalt SR logo, blue light/dark popup, and blue conversion badges are reflected in the current icons, promo tile, and Screenshot 1.
- The promo tile centers the logo/name lockup, headline, and both description lines with balanced side margins.
- After a palette change, run `npm run brand:store` to regenerate the logo icons, promo tile, and Screenshot 1 together. Rebuild the upload ZIP afterward.
- Refresh Screenshot 2 after the next popup capture to show the toolbar theme switch and current-site controls.
- Show a site-specific dollar-symbol preference in use.

## Release Package

Run `powershell -ExecutionPolicy Bypass -File scripts/package-extension.ps1` to create `release/SideRate-0.1.0.zip`. The ZIP contains only files from `extension/` and is excluded from Git.

## Version History

- 0.1.0, 2026-09-28: Show Best Buy conversions beside the primary customer price only and widen the toolbar popup for paired controls.

## Permissions Justification

| Permission or access | Type | Justification |
|---|---|---|
| storage | Permission | Saves the user’s currency, conversion preferences, onboarding state, site-specific preferences, and locally cached reference rates. |
| tabs | Permission | Lets the toolbar popup identify the currently selected website so the user can set that site’s conversion and dollar-symbol preferences. |
| https://api.frankfurter.dev/* | Host permission | Retrieves public reference exchange rates used to calculate the displayed estimate. No page content is included in these requests. |
| http://*/* and https://*/* | Content-script site access | Reads visible price text and inserts an adjacent conversion badge on pages the user visits. Browser-internal pages are excluded. |

## Privacy and Data Use

Data collection: No. SideRate does not collect, sell, or transmit page text, shopping-cart contents, payment details, account credentials, browsing history, or personal information to SideRate or third parties.

The extension stores preferences and a reference-rate cache in the browser. Browser sync may synchronize those preferences between a user’s browsers according to the browser account settings.

Data use certification:

- Data is not sold to third parties.
- Data is not used for purposes unrelated to SideRate’s core function.
- Data is not used for creditworthiness or lending purposes.

## Privacy Policy

Privacy policy URL: https://otsu77.github.io/SideRate-legal/privacy/

## Distribution

Visibility: To be decided

Regions: All regions

## Developer Information

Publisher name: To be provided before submission

Contact email: siderate.app@gmail.com

Support email: siderate.app@gmail.com

Homepage URL: https://otsu77.github.io/SideRate-legal/

## Version History

| Version | Date | Changes | Status |
|---|---|---|---|
| 0.1.0 | 2026-09-30 | Initial store-submission draft with local price conversion, one-hour rate caching, currency preferences, site controls, grid-card price support, release assets, a popup theme switch beside the brand, product-title false-positive protection, and a shared color palette for the UI and brand assets. | Draft |

## Review Notes

Known limitations:

- Prices rendered in images, canvas, or PDFs may not be detected.
- Conversion is an estimate and excludes card-network spreads, taxes, fees, and checkout-time changes.
- The privacy policy is publicly available at https://otsu77.github.io/SideRate-legal/privacy/.
