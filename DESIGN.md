---
name: SideRate
description: A browser extension that keeps original prices visible beside local-currency estimates.
colors:
  forest: "#174b35"
  forest-deep: "#113b2a"
  mint: "#dff3e6"
  mint-action: "#16724b"
  paper: "#f6f6f2"
  ink: "#1b2922"
  muted: "#647168"
  divider: "#d9dfd9"
  focus: "#267c57"
  danger: "#b6413b"
  control-border: "#b9c6bc"
  control-border-hover: "#799582"
  switch-idle: "#a9b5ad"
  field-label: "#1b2922"
  panel-supporting: "#647168"
  info-surface: "#e8f1e9"
  info-ink: "#113b2a"
  success: "#218a55"
  success-dark: "#68d998"
  theme-track-on: "#17855c"
  action-hover: "#e2eee5"
  action-active: "#d4e5d8"
  badge-ink: "#176246"
  badge-ink-dark: "#a7f0c8"
  badge-border: "rgba(47, 121, 95, 0.25)"
  badge-border-dark: "rgba(167, 240, 200, 0.3)"
  white-divider: "rgb(255 255 255 / 0.2)"
  neutral-shadow: "rgb(0 0 0 / 0.14)"
  dark-muted: "#b4c7bb"
  dark-divider: "#304238"
  dark-action: "#8cddb0"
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
    textColor: "{colors.mint-action}"
    rounded: "{rounded.control}"
    padding: "8px"
    height: "36px"
  currency-select:
    backgroundColor: "#f8fff9"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 13px"
    height: "44px"
---

# Design System: SideRate

## Overview

**Creative North Star: "The Quiet Currency Companion"**

SideRate is a compact operating surface, not a financial dashboard. It should feel calm, immediate, and trustworthy while users make a single decision: whether estimates should appear and in which currency. A warm paper surface, real product icon, and restrained green details keep the interface useful without looking like a generic finance card.

**Key Characteristics:**

- Calm, practical, and privacy-aware
- A single plain-language preference group for the user choice
- High-contrast copy and unobtrusive supporting status
- Compact controls with generous hit areas

## Colors

The palette uses forest green for trust and focus, fresh mint for selected value and feedback, and lightly tinted neutrals for calm reading surfaces.

### Primary

- **Forest**: the signature conversion panel and brand mark.
- **Mint**: the selected-value highlight and supportive emphasis.
- **Mint Action**: interactive text and enabled switch state.

### Neutral

- **Paper**: the light-mode canvas.
- **Ink**: primary text against light surfaces.
- **Muted Green Gray**: secondary guidance and rate status.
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
- **Focus:** A 3px mint focus outline with 3px offset.

### Enable switch

- **Shape:** Pill track with a round thumb.
- **Size:** 44px interaction area with a 42 by 26px visual track.
- **State:** Mint-action track communicates enabled state, backed by the native checkbox state.

### Quiet action button

- **Shape:** Rounded rectangle (8px).
- **Size:** At least 44px wide and 36px high.
- **State:** Transparent at rest, light mint surface on hover and active states, with a visible focus outline.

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
