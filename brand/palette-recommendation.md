# SideRate palette recommendation

Research date: 2026-09-30. Historical recommendation.

Decision update: the user selected the cobalt-blue logo variant on 2026-09-30. The implemented palette in `palette.json` follows that choice. The teal research below is retained as a historical recommendation, not the approved brand direction.

## Decision

Choose **deep teal, warm paper, and pale aqua**. This is my best design recommendation for SideRate's cross-border shopping utility, not a scientifically established revenue-maximizing palette.

The intended character is precise, approachable, and quiet. SideRate should feel like a useful paid-quality tool, not a coupon promotion, trading dashboard, or bank. Impeccable's semantic-color guidance informed the separation between actions, informational estimates, and status.

## What the evidence supports

Research reviewed by Elliot reports higher quality and trustworthiness evaluations for blue stores/logos in some contexts, but also emphasizes methodological limitations and context-dependent effects. This supports considering a blue-adjacent direction, not claiming that teal inherits guaranteed trust or increases sales. [Elliot, 2015](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2015.00368/full)

A study of 4,598 participants across 30 nations found shared color-emotion associations alongside differences linked to linguistic and geographic proximity. It studied color terms and emotions, not these exact hex colors or purchase behavior. SideRate's international audience makes universal claims such as "green means money" unreliable. [Jonauskaite and colleagues, 2020](https://www.psychologicalscience.org/journals/psychological-science/0956797620948810/)

For category context, Wise publishes a bright-green logo asset, and Honey describes an orange toolbar icon and green coupon indicators. These are brand observations, not evidence of superior performance. My inference: restrained teal gives SideRate some visual separation from those examples while retaining continuity with its existing green identity. [Wise media kit](https://newsroom.wise.com/en-NAM/assets/228784/), [Honey FAQ](https://www.joinhoney.com/en/faq)

## Alternatives considered

| Direction | Tradeoff | Verdict |
| --- | --- | --- |
| Existing forest green | Most continuity and least migration; to my eye, closer to savings/eco styling | Good fallback |
| Cobalt and navy | Familiar finance/technology character; blue has relevant perception research, but that does not prove commercial advantage | Credible, less distinctive direction |
| Deep teal and paper | Quiet utility character, continuity with green, cohesive light/dark treatment | Recommended |

These aesthetic assessments are design judgments, not experimentally measured rankings.

## Exact proposed roles

| Role | Light theme | Dark theme |
| --- | --- | --- |
| Canvas | `#F7F8F5` | `#101A1D` |
| Surface/control | `#FFFFFF` | `#1B2C30` |
| Main text | `#142C34` | `#F0F6F5` |
| Supporting text | `#51656B` | `#B7C9CC` |
| Primary action/focus | `#0F6268` | `#80DED2` |
| Action label | `#FFFFFF` | `#0B282D` |
| Light action hover | `#0C4A50` | Define separately during implementation |
| Conversion badge background | `#DDF4F0` | `#16383C` |
| Conversion badge text | `#15575D` | `#A4E9DE` |

Optional future paid-plan label: amber `#E9B44C` with dark text `#4B3413`. This is a proposed hierarchy cue, not a claim that gold makes users pay. Do not add a second accent unless a real pricing surface needs it.

Use the same teal family for the SR artwork, toolbar icons, demo, promo tile, and store screenshots. Preserve the existing SR silhouette. The raster logo's hue rotation is approximate: independently matching its letters and background to exact tokens requires a vector master. Do not promise an exact raster match from hue rotation alone.

## Verified text contrast

Calculated using sRGB relative luminance and `(Llighter + 0.05) / (Ldarker + 0.05)`:

| Pair | Ratio |
| --- | --- |
| Light main text on canvas | 13.68:1 |
| Light supporting text on canvas | 5.75:1 |
| White primary-action label on teal | 7.08:1 |
| White label on hover teal | 9.95:1 |
| Light conversion badge | 7.16:1 |
| Dark main text on canvas | 16.17:1 |
| Dark supporting text on surface | 8.44:1 |
| Dark action label on aqua | 9.81:1 |
| Dark conversion badge | 9.18:1 |
| Optional amber label | 6.17:1 |

All listed text pairs exceed WCAG AA's 4.5:1 normal-text minimum. This is a palette check, not a complete accessibility audit or a rendered-state verification. Small badges need margin above the minimum. [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## Rules for application

- Keep conversions secondary to merchant prices. Retain the approximation sign and currency code; never style estimates as guaranteed savings.
- Use filled teal for actionable controls and pale aqua for informational badges. Avoid gradients, decorative glow, and unrelated accent colors.
- Keep success, warning, and error roles separate from branding. Pair color with readable text and state, not just a dot. [W3C use-of-color guidance](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- Compose dark mode independently. Verify focus, hover, disabled states, color-vision deficiencies, and badges against actual merchant pages when applying the palette.
- Update `brand/palette.json`, regenerate all assets with `npm run brand:store`, run brand and popup checks, inspect the rendered logo and badges, then rebuild the upload ZIP. The proposal does not yet define every state token.

## Monetization implications

My recommendation is to prioritize accurate detection, legibility, clear estimate limits, and retention before optimizing a button color. Visual consistency can support the product's presentation; this research does not establish willingness to pay for SideRate.

Before publishing, ask representative cross-border shoppers to identify the original price, conversion estimate, and primary action in both themes. Use their observations for comprehension problems, not statistical sales claims.

Once there is enough traffic, test the teal direction against the existing green while keeping copy, layout, price, and features constant. Define the hypothesis and success metric beforehand; watch install completion, activation, retention, and complaints. If paid features exist, measure paid conversion as well. Do not declare a winner from a handful of users. Microsoft's experimentation guidance supports clear hypotheses, interpretable metrics, and guardrails. [Microsoft Research](https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-pre-experiment-stage/)
