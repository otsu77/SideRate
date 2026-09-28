# Contributing to SideRate

## Local workflow

1. Create a focused branch from `main`.
2. Make the smallest safe change that solves the problem.
3. Run `npm test`. For popup markup or CSS changes, also run `npm run test:popup-layout`.
4. Reload the unpacked extension and manually verify the popup and demo page when touching extension behavior.
5. Open a pull request with user impact, test evidence, and any privacy or permission implications.

## Engineering principles

- Preserve the merchant's original price; SideRate only adds an estimate.
- Treat page content as private. Do not transmit, log, or use it for analytics without an explicit product and privacy decision.
- Keep the content script defensive: avoid form fields, editors, scripts, and content created by SideRate itself.
- Prefer native browser APIs and small, dependency-free modules while the extension is an MVP.

## Testing expectations

Parser changes need test cases for both a valid and rejected input. Conversion changes need coverage for unavailable source/target rates and rounding-sensitive values. Popup changes need the 430px and 250px layout check, then a manual Chrome or Edge verification of the loaded extension.

## Commit style

Use imperative, scoped messages such as `fix: parse European price formatting` or `docs: clarify extension permissions`.

