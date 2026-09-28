# Architecture

SideRate is a Manifest V3 browser extension with no application backend.

## Components

| Component | Responsibility |
| --- | --- |
| `extension/price.js` | Stateless price detection, number parsing, and cross-rate conversion. Shared by the content script and Node tests. |
| `extension/content.js` | Scans eligible page text nodes, renders local estimate badges, and observes later DOM changes. |
| `extension/background.js` | Fetches Frankfurter reference rates, coalesces duplicate requests, and caches rates in local extension storage. |
| `extension/popup.*` | Lets a user choose a target currency, enable/disable conversion, refresh rates, and inspect rate status. |

## Data flow

1. The popup saves `enabled` and `target` in `chrome.storage.sync`.
2. The content script requests rates from the background service worker.
3. The worker uses a 12-hour cache in `chrome.storage.local`, otherwise fetches public reference rates from Frankfurter.
4. The content script detects prices in visible text, converts them through EUR, and appends a badge locally.
5. Storage changes cause open pages to re-render their badges.

## Privacy boundary

The page scanner and conversion calculation execute in the browser. Browsing text never leaves the browser. The background worker's only network request is the public rate endpoint.

## Known technical constraints

- A generic text-node scanner cannot reliably identify prices split across elements or embedded in images.
- Currency symbols can be ambiguous. `$` defaults to USD until a user/site-specific choice exists.
- The data provider determines which ISO codes can be converted.
- A service worker can stop between events, so durable data must remain in extension storage.

