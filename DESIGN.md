---
name: SideRate
description: A browser extension that keeps original prices visible beside local-currency estimates.
colors:
  forest: "#123c2a"
  forest-deep: "#0d2c1f"
  mint: "#b9efce"
  mint-action: "#148455"
  paper: "#f7faf7"
  ink: "#10231b"
  muted: "#5e7066"
  divider: "#d4e1d7"
  focus: "#59b981"
  danger: "#b8423a"
  control-border: "#5e9175"
  switch-idle: "#aabbb0"
  field-label: "#c0e8d0"
  panel-supporting: "#c5e2d1"
  info-surface: "#daf3e3"
  info-ink: "#157b4c"
  success: "#218a55"
  action-hover: "#e4f4ea"
  action-active: "#d3eedc"
  dark-switch-idle: "#62776a"
  dark-info-surface: "#1d4a33"
  dark-action-hover: "#1c3c2a"
  dark-action-active: "#264e36"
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

SideRate is a compact operating surface, not a financial dashboard. It should feel calm, immediate, and trustworthy while users make a single decision: whether estimates should appear and in which currency. The dark forest panel concentrates brand confidence around that action, while the surrounding paper surface keeps supporting detail light.

**Key Characteristics:**

- Calm, practical, and privacy-aware
- A single strong forest region for the user choice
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

**The One Strong Region Rule.** Forest owns the currency-selection panel. No other region competes for attention at the same strength.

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

The popup has a 350px preferred width and never exceeds the available viewport width. It follows a compact vertical rhythm: 20px section padding, 20px between the header and selection surface, and 8 to 12px within control groups. Flex children may shrink when localized copy expands.

## Elevation & Depth

Depth is restrained. The currency-selection panel carries one low-opacity neutral ambient shadow in light mode. Dividers define secondary groups. There are no floating cards or decorative glow effects.

### Named Rules

**The Grounded Surface Rule.** A surface uses either a border or an ambient shadow to establish hierarchy, never both at equal strength.

## Shapes

Primary surfaces use gently rounded corners: 16px for the selection panel and 10px for controls. The switch is the sole pill-shaped control. The brand mark has a compact 12px square radius.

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
