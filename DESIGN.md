---
name: SideRate
description: A browser extension that keeps original prices visible beside local-currency estimates.
colors:
  # Generated from brand/palette.json by npm run brand.
  light-canvas: "#f7f8fc"
  light-surface: "#ffffff"
  light-ink: "#18253e"
  light-muted: "#52617a"
  light-brand: "#214ead"
  light-brand-strong: "#173d8d"
  light-accent: "#e1ecff"
  light-accent-strong: "#214ead"
  light-line: "#d7deeb"
  light-focus: "#214ead"
  light-warning: "#9b781b"
  light-danger: "#b6413b"
  light-control: "#ffffff"
  light-control-border: "#8797b3"
  light-control-border-hover: "#214ead"
  light-preview: "#e8effb"
  light-button-hover: "#e1eaff"
  light-button-active: "#d1dfff"
  light-switch-idle: "#8797b3"
  light-selection-ink: "#ffffff"
  light-success: "#218a55"
  light-theme-track-on: "#214ead"
  light-thumb: "#ffffff"
  light-thumb-shadow: "rgba(0, 0, 0, 0.18)"
  dark-canvas: "#101827"
  dark-surface: "#1c2a43"
  dark-ink: "#f1f5ff"
  dark-muted: "#bdcbe3"
  dark-brand: "#a9c9ff"
  dark-brand-strong: "#dceaff"
  dark-accent: "#233f6b"
  dark-accent-strong: "#a9c9ff"
  dark-line: "#40516d"
  dark-focus: "#a9c9ff"
  dark-warning: "#e7ba55"
  dark-danger: "#ff9d96"
  dark-control: "#18263d"
  dark-control-border: "#6d81a5"
  dark-control-border-hover: "#a9c9ff"
  dark-preview: "#1b3052"
  dark-button-hover: "#263f66"
  dark-button-active: "#314f7c"
  dark-switch-idle: "#6d81a5"
  dark-selection-ink: "#14264a"
  dark-success: "#68d998"
  badge-light-background: "#e8f0ff"
  badge-light-ink: "#214ead"
  badge-light-border: "#214ead"
  badge-dark-background: "#152b55"
  badge-dark-ink: "#d5e5ff"
  badge-dark-border: "#a9c9ff"
  demo-canvas: "#0d1629"
  demo-ink: "#f1f5ff"
  demo-accent: "#a9c9ff"
  demo-muted: "#b1c2de"
  demo-border: "#35496d"
  demo-surface: "#18253e"
  demo-featured-border: "#789fe8"
  demo-featured-surface: "#1b3156"
  demo-label: "#b6c9e8"
  demo-period: "#aabbd8"
  demo-list: "#b6c9e8"
  demo-dynamic-border: "#5873a1"
  demo-button: "#d5e5ff"
  demo-button-ink: "#173d8d"
  promo-canvas: "#0d1629"
  promo-halo: "#789fe8"
  promo-surface: "#18253e"
  promo-border: "#35496d"
  promo-brand: "#d5e5ff"
  promo-ink: "#f1f5ff"
  promo-muted: "#b1c2de"

typography:
  title:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    letterSpacing: "-0.03em"
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 800
    letterSpacing: "0.08em"
  supporting:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  xs: "6px"
  sm: "8px"
  brand: "12px"
  control: "10px"
  surface: "16px"
  pill: "999px"
spacing:
  compact: "8px"
  control: "12px"
  section: "20px"
components:
  button-quiet:
    textColor: "{colors.light-accent-strong}"
    rounded: "{rounded.control}"
    padding: "8px"
    height: "36px"
  currency-select:
    backgroundColor: "{colors.light-control}"
    textColor: "{colors.light-ink}"
    rounded: "{rounded.control}"
    padding: "10px 13px"
    height: "44px"
---

# Design System: SideRate

## Overview

**Creative North Star: "The Quiet Currency Companion"**

SideRate is a compact operating surface, not a financial dashboard. It should feel calm, immediate, and trustworthy while users make a single decision: whether estimates should appear and in which currency. A cool off-white surface, the approved cobalt SR icon, and restrained blue details keep the interface useful without looking like a generic finance card.

**Key Characteristics:**

- Calm, practical, and privacy-aware
- A single plain-language preference group for the user choice
- High-contrast copy and unobtrusive supporting status
- Compact controls with generous hit areas

## Colors

The editable palette lives in `brand/palette.json`. Run `npm run brand` to regenerate popup and badge tokens, demo colors, the SR logo and its icon sizes, the promo tile, and this document's color metadata. Run `npm run brand:store` to also capture the real extension at 1280 x 800. Generated CSS is committed so loading the unpacked extension needs no build.

`hueShiftDegrees` rotates the existing brand colors and the preserved SR artwork together. Set it back to `0` to restore the base colors. Warning, danger, and success tokens are excluded from the hue shift. For precise adjustments, edit the named hex colors in the popup light/dark, badge, demo, or promo groups. The build rejects unreadable text combinations before changing outputs.

The original logo is kept in `brand/logo-source.png`; generated assets always start from that master so repeated recoloring does not accumulate changes.

The approved palette uses cobalt blue for actions and focus, ice blue for informational estimates, and lightly tinted neutrals for calm reading surfaces. Success, warning, and error colors remain semantic rather than following the brand hue.

### Primary

- **Cobalt**: the brand mark and primary actions.
- **Ice Blue**: the selected-value highlight and supportive emphasis.
- **Blue Action**: interactive text and enabled switch state.

### Neutral

- **Paper**: the light-mode canvas.
- **Ink**: primary text against light surfaces.
- **Muted Blue Gray**: secondary guidance and rate status.
- **Divider**: quiet structural separation.

### Named Rules

**The One Strong Region Rule.** The conversion preference group is the visual focus. It earns attention through proximity and typography, not a dark container.

**The Explicit State Rule.** Status always combines a colored dot with readable text. Color never carries meaning alone.

## Typography

**Body Font:** System sans-serif stack

**Character:** Compact and readable. Typography supports rapid scanning rather than editorial display.

### Hierarchy

- **Title** (800, 17px): SideRate product name.
- **Body** (400, 14px, 1.5): explanatory copy and currency selection.
- **Supporting** (400, 12px, 1.5): status and helper copy.
- **Label** (800, 12px, 0.08em tracking, uppercase): field label only.

### Named Rules

**The Readable Utility Rule.** Functional and supporting text never drops below 12px.

## Layout

The popup uses a 560px desktop width so the header and paired controls remain on one row. It follows a compact vertical rhythm: 22px outer padding, 12px between paired controls, and 14 to 22px between content groups. The rate timestamp sits left in the footer, with the filled Refresh rates button on the right. A pill switch with sun and moon symbols sits immediately beside the SideRate name and remembers the chosen light or dark palette.

## Elevation & Depth

Depth is restrained. Dividers define secondary groups, while the example conversion has a quiet tinted surface. There are no floating cards, decorative glow effects, or nested containers.

### Named Rules

**The Grounded Surface Rule.** Use spacing and dividers before adding a surface. The example conversion may use a quiet tint because it communicates a live result.

## Shapes

Controls use 9px corners and the example conversion uses a 10px radius. The switch is the sole pill-shaped control. The real product icon is used in the header rather than a letterform stand-in.

## Components

### Currency select

- **Shape:** Soft control corners (10px).
- **Size:** At least 44px high.
- **Focus:** A 3px blue focus outline with 3px offset.

### Enable switch

- **Shape:** Pill track with a round thumb.
- **Size:** 44px interaction area with a 42 by 26px visual track.
- **State:** Blue-action track communicates enabled state, backed by the native checkbox state.

### Quiet action button

- **Shape:** Rounded rectangle (8px).
- **Size:** At least 44px wide and 36px high.
- **State:** Transparent at rest, light blue surface on hover and active states, with a visible focus outline.

### Conversion badge

- **Style:** Small, inline estimate that follows rather than replaces merchant pricing.
- **State:** Includes text content and a tooltip explaining freshness. Light and dark website contexts have dedicated contrast-safe colors.

## Do's and Don'ts

### Do:

- **Do** preserve the merchant's original price and make the estimate visually secondary.
- **Do** use semantic color tokens so light and dark modes remain coherent.
- **Do** keep controls comfortably operable with keyboard and pointer input.

### Don't:

- **Don't** use a second dominant color region in the popup.
- **Don't** rely on a status dot without text.
- **Don't** shrink functional text below 12px.
