---
version: alpha
name: Coinbase
description: |
  Coinbase's design system embodies modern fintech clarity with a
  forward-facing, trustworthy aesthetic. The visual language combines bold
  primary blue accents with a clean neutral palette, creating an interface that
  feels both sophisticated and approachable. Large, confident typography and
  ample whitespace convey stability and transparency—essential qualities for a
  financial platform. The system prioritizes usability and data legibility,
  employing high contrast and deliberate color blocking rather than layered
  shadows, resulting in a design that feels contemporary, efficient, and
  reassuring to users managing digital assets.
source:
  url: "https://coinbase.com"
  pagesAnalyzed: 1
  extractedAt: 2026-11-03
  tokensMeasured: true
colors:
  primary: "#0052FF"
  link: "#578BFA"
  canvas: "#EEF0F3"
  surface-alt: "#FFFFFF"
  on-primary: "#FFFFFF"
  ink: "#0A0B0D"
  body: "#5B616E"
  muted: "#FFFFFF"
  accent-1: "#0667D0"
  accent-2: "#282B31"
  neutral-1: "#000000"
typography:
  display-xl:
    fontFamily: CoinbaseDisplay
    fontSize: 80px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  display-lg:
    fontFamily: CoinbaseDisplay
    fontSize: 64px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  display-lg-coinbaseicons:
    fontFamily: CoinbaseIcons
    fontSize: 64px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  display-md:
    fontFamily: CoinbaseDisplay
    fontSize: 44px
    fontWeight: 400
    lineHeight: 1.09
    letterSpacing: 0px
  heading:
    fontFamily: CoinbaseSans
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0px
  body-xl:
    fontFamily: CoinbaseIcons
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  body-lg:
    fontFamily: CoinbaseText
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.56
    letterSpacing: 0px
  body-lg-strong:
    fontFamily: CoinbaseSans
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: 0px
  body-md:
    fontFamily: CoinbaseSans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 0.94
    letterSpacing: 0px
  body-md-coinbasetext:
    fontFamily: CoinbaseText
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  body-md-strong:
    fontFamily: CoinbaseSans
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0px
  button-xl:
    fontFamily: CoinbaseSans
    fontSize: 36px
    fontWeight: 400
    lineHeight: 1.11
    letterSpacing: 0px
  button-lg:
    fontFamily: CoinbaseIcons
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  button-md:
    fontFamily: CoinbaseText
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  button-sm:
    fontFamily: CoinbaseSans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: 0px
  button-sm-coinbaseicons:
    fontFamily: CoinbaseIcons
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
rounded:
  none: 0px
  xs: 56px
  full: 9999px
spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
elevationStrategy: color-blocking
themes:
  derived: dark   # the other theme is the site's measured palette
  light:
    bg: "#EEF0F3"
    surface: "#FFFFFF"
    surfaceRaised: "#F5F5F5"
    text: "#0A0B0D"
    textMuted: "#5B616E"
    border: "#D3D5D7"
    accent: "#0052FF"
    accentFg: "#FFFFFF"
    focusRing: "#0052FF"
    elevation: shadow
  dark:
    bg: "#080C16"
    surface: "#171B24"
    surfaceRaised: "#232730"
    text: "#F5F8FF"
    textMuted: "#9B9EA6"
    border: "#30333B"
    accent: "#3D7CFF"
    accentFg: "#0B0B0C"
    focusRing: "#0052FF"
    elevation: "border+surface"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.muted}"
    fontSize: 16px
    fontWeight: 600
    fontFamily: CoinbaseSans
    padding: "16px 32px 16px 32px"
    rounded: "{rounded.xs}"
    height: 56px
    lineHeight: 1.15
  button-filled:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    fontSize: 16px
    fontWeight: 600
    fontFamily: CoinbaseSans
    padding: "0px 24px 0px 24px"
    rounded: "{rounded.xs}"
    height: 44px
    lineHeight: 1.15
  button-secondary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.muted}"
    fontSize: 16px
    fontWeight: 600
    fontFamily: CoinbaseSans
    padding: "16px 32px 16px 32px"
    rounded: "{rounded.xs}"
    height: 56px
    lineHeight: 1.15
  button-secondary-sm:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ink}"
    fontSize: 16px
    fontWeight: 600
    fontFamily: CoinbaseSans
    padding: "0px 24px 0px 24px"
    rounded: "{rounded.xs}"
    height: 44px
    lineHeight: 1.15
  button-filled-2:
    backgroundColor: "{colors.accent-2}"
    textColor: "{colors.ink}"
    fontSize: 16px
    fontWeight: 600
    fontFamily: CoinbaseSans
    padding: "0px 24px 0px 24px"
    rounded: "{rounded.xs}"
    height: 44px
    lineHeight: 1.15
  button-text:
    typography: "{typography.button-sm}"
    textColor: "{colors.neutral-1}"
    padding: "12px 24px 12px 24px"
    rounded: 100000px
    height: 44px
  card:
    typography: "{typography.button-sm}"
    backgroundColor: "rgb(247, 248, 249)"
    textColor: "{colors.neutral-1}"
    padding: "32px 32px 32px 32px"
    rounded: "{rounded.xs}"
  navigation:
    typography: "{typography.button-sm}"
    textColor: "{colors.neutral-1}"
    height: 44px
  footer:
    typography: "{typography.button-sm}"
    textColor: "{colors.neutral-1}"
  link:
    typography: "{typography.button-sm}"
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.primary}"
    padding: "10px 16px 10px 16px"
  link-lg:
    typography: "{typography.button-sm}"
    backgroundColor: "rgba(10, 11, 13, 0)"
    textColor: "{colors.link}"
states:
  other-disabled:
    target: other
    state: disabled
    opacity: 0.5
  other-focus:
    target: other
    state: focus
    outline: none
  other-focus-visible:
    target: other
    state: focus-visible
    outlineWidth: 2px
  other-active:
    target: other
    state: active
    transform: "scale(0.98)"
  other-hover:
    target: other
    state: hover
    opacity: 1
  input-hover:
    target: input
    state: hover
    opacity: 0
  link-focus:
    target: link
    state: focus
    outline: "{colors.neutral-1} solid 2px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 2px
  link-hover:
    target: link
    state: hover
    textColor: "rgb(86, 86, 86)"
  button-hover:
    target: button
    state: hover
    opacity: 1
    textDecoration: underline
  button-active:
    target: button
    state: active
    backgroundColor: "rgb(44, 100, 21)"
    textColor: "{colors.muted}"
    borderColor: "rgba(162, 192, 169, 0.5)"
    borderWidth: 1px
  input-focus:
    target: input
    state: focus
    outline: "{colors.neutral-1} auto 1px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 1px
  link-focus-visible:
    target: link
    state: focus-visible
    outline: "{colors.neutral-1} solid 2px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 2px
  button-focus:
    target: button
    state: focus
    outline: "{colors.neutral-1} solid 2px"
    outlineColor: "{colors.neutral-1}"
    outlineWidth: 2px
  button-focus-visible:
    target: button
    state: focus-visible
    outline: "rgb(0, 95, 204) solid 1px"
    outlineColor: "rgb(0, 95, 204)"
    outlineWidth: 1px
breakpoints:
  - width: 375
    containerWidth: 375
    gridColumns: 1
    navLinksVisible: 0
    menuToggleVisible: true
    headingPx: 52
    bodyPx: 16
    sectionPaddingX: 0
  - width: 768
    containerWidth: 768
    gridColumns: 2
    navLinksVisible: 0
    menuToggleVisible: true
    headingPx: 64
    bodyPx: 16
    sectionPaddingX: 0
  - width: 1024
    containerWidth: 1024
    gridColumns: 2
    navLinksVisible: 0
    menuToggleVisible: true
    headingPx: 64
    bodyPx: 16
    sectionPaddingX: 0
  - width: 1280
    containerWidth: 1200
    gridColumns: 2
    navLinksVisible: 2
    menuToggleVisible: false
    headingPx: 80
    bodyPx: 16
    sectionPaddingX: 0
  - width: 1440
    containerWidth: 1200
    gridColumns: 2
    navLinksVisible: 2
    menuToggleVisible: false
    headingPx: 80
    bodyPx: 16
    sectionPaddingX: 0
coverage:
  stylesheetsBlocked: true
  responsiveMeasured: true
  archetypesDetected: 0
  archetypesUnnamed: 0
  statesFound: 61
  gradientsFound: 0
  semanticRampDeclared: false
  rolesUnassigned: 3
---

# Design System Inspired by Coinbase

## 1. Visual Theme & Atmosphere

Coinbase's design system embodies modern fintech clarity with a forward-facing, trustworthy aesthetic. The visual language combines bold primary blue accents with a clean neutral palette, creating an interface that feels both sophisticated and approachable. Large, confident typography and ample whitespace convey stability and transparency—essential qualities for a financial platform. The system prioritizes usability and data legibility, employing high contrast and deliberate color blocking rather than layered shadows, resulting in a design that feels contemporary, efficient, and reassuring to users managing digital assets.

**Key Characteristics**
- Vibrant primary blue (`{colors.primary}` — `#0052FF`) reserved for primary CTAs and brand moments
- Clean, neutral surface hierarchy with subtle background variations
- Pill-shaped buttons and cards with generous border radius for approachability
- Large display typography with commanding presence
- Minimal use of shadows; depth achieved through color and surface layering
- Data-forward layout with clear visual hierarchy supporting financial transactions

## 2. Color Palette & Roles

### Primary
- **Primary / Brand** (`{colors.primary}` — `#0052FF`): Primary call-to-action buttons, brand accent, active states, and key interactive elements

### Interactive & Links
- **Link** (`{colors.link}` — `#578BFA`): Inline link text color for secondary navigation and content links

### Neutral Scale
- **Ink** (`{colors.ink}` — `#0A0B0D`): Primary text color for headings and high-emphasis content
- **Body** (`{colors.body}` — `#5B616E`): Body copy and secondary text
- **Surface Alt** (`{colors.surface-alt}` — `#FFFFFF`): White surfaces for primary cards, modals, and elevated content; also label text on branded backgrounds

### Surface & Backgrounds
- **Canvas** (`{colors.canvas}` — `#EEF0F3`): Default page background and section dividers

### Decorative Accents
- **Accent / Decorative 1** (`{colors.accent-1}` — `#0667D0`): Decorative accent with no assigned semantic role
- **Accent / Decorative 2** (`{colors.accent-2}` — `#282B31`): Decorative accent with no assigned semantic role

## 3. Typography Rules

### Font Family

**Primary Display Font**: CoinbaseDisplay
- Fallback stack: `CoinbaseDisplay, system-ui, sans-serif`

**Primary UI Font**: CoinbaseSans
- Fallback stack: `CoinbaseSans, system-ui, sans-serif`

**Body/Text Font**: CoinbaseText
- Fallback stack: `CoinbaseText, system-ui, sans-serif`

**Icon Font**: CoinbaseIcons
- Fallback stack: `CoinbaseIcons, system-ui, sans-serif`

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| Display XL | CoinbaseDisplay | 80px | 400 | 1 | 0px | Hero headings, maximum impact |
| Display LG | CoinbaseDisplay | 64px | 400 | 1 | 0px | Large section headings |
| Display MD | CoinbaseDisplay | 44px | 400 | 1.09 | 0px | Subheadings, card titles |
| Heading | CoinbaseSans | 20px | 600 | 1.4 | 0px | Section subheadings, emphasis |
| Body LG | CoinbaseText | 18px | 400 | 1.56 | 0px | Expanded body copy |
| Body LG Strong | CoinbaseSans | 18px | 600 | 1.33 | 0px | Emphasized body text |
| Body MD | CoinbaseSans | 16px | 400 | 0.94 | 0px | Standard body copy, links |
| Body MD Strong | CoinbaseSans | 16px | 600 | 1.25 | 0px | Emphasized standard text |
| Body MD (CoinbaseText) | CoinbaseText | 16px | 400 | 1.5 | 0px | Body copy variant |
| Button XL | CoinbaseSans | 36px | 400 | 1.11 | 0px | Large button text |
| Button LG | CoinbaseIcons | 24px | 400 | 1 | 0px | Large interactive button |
| Button MD | CoinbaseText | 18px | 400 | 1 | 0px | Standard button text |
| Button SM | CoinbaseSans | 16px | 400 | 1.15 | 0px | Small button text |
| Body XL | CoinbaseIcons | 20px | 400 | 1 | 0px | Icon/glyph sizing |

### Principles

- **Display sizes command attention**: Largest headings use 80px weight 400 with tight line height to maximize impact
- **Hierarchy through weight, not size**: Body variants achieve emphasis via weight (600) rather than size multiplication
- **Legibility first**: Body text uses taller line heights (1.5–1.56) for comfortable reading; display uses tight line heights (1–1.09) for visual impact
- **Consistent letter spacing**: All typography maintains 0px letter spacing—no tracking adjustments across weights or sizes
- **Font pairing strategy**: CoinbaseDisplay for hero moments, CoinbaseSans for UI and controls, CoinbaseText for body prose

## 4. Component Stylings

### Buttons

**Primary Button**
- Background: `{colors.primary}` (`#0052FF`)
- Text Color: `{colors.surface-alt}` (`#FFFFFF`)
- Font: CoinbaseSans, 16px, weight 600
- Padding: `16px 32px`
- Border Radius: `{rounded.full}` (56px)
- Border: None
- Height: 56px
- Line Height: 1.15

**Primary Button Hover**
- Background: `#0052FF` with increased intensity
- Opacity: 1

**Secondary Button**
- Background: `{colors.ink}` (`#0A0B0D`)
- Text Color: `{colors.surface-alt}` (`#FFFFFF`)
- Font: CoinbaseSans, 16px, weight 600
- Padding: `16px 32px`
- Border Radius: `{rounded.full}` (56px)
- Border: None
- Height: 56px

**Secondary Button Small**
- Background: `{colors.ink}` (`#0A0B0D`)
- Text Color: `{colors.ink}` (`#0A0B0D`)
- Font: CoinbaseSans, 16px, weight 600
- Padding: `0px 24px`
- Border Radius: `{rounded.full}` (56px)
- Height: 44px

**Ghost / Text Button**
- Background: Transparent
- Text Color: `{colors.ink}` (`#0A0B0D`)
- Font: CoinbaseSans, 16px, weight 400
- Padding: `12px 24px`
- Border Radius: `{rounded.full}` (56px)
- Border: None
- Height: 44px

**Filled Variant**
- Background: `{colors.canvas}` (`#EEF0F3`)
- Text Color: `{colors.surface-alt}` (`#FFFFFF`)
- Font: CoinbaseSans, 16px, weight 600
- Padding: `0px 24px`
- Border Radius: `{rounded.full}` (56px)
- Height: 44px

### Cards & Containers

**Default Card**
- Background: `#F7F8F9`
- Text Color: `{colors.ink}` (`#0A0B0D`)
- Font: CoinbaseSans, 16px, weight 400
- Padding: `{spacing.xl}` (`32px`)
- Border Radius: `{rounded.xs}` (56px)
- Border: None
- Box Shadow: None

### Inputs & Forms

**Text Input (Focus)**
- Border Color: `{colors.ink}` (`#0A0B0D`)
- Border Width: 1px
- Outline: None

**Text Input (Default)**
- Background: `{colors.surface-alt}` (`#FFFFFF`)

### Navigation

**Main Navigation**
- Background: Transparent
- Text Color: `{colors.ink}` (`#0A0B0D`)
- Font: CoinbaseSans, 16px, weight 400
- Height: 44px
- Padding: None
- Border: None

**Navigation Link Hover**
- Text Color: `#5B616E` (darkened body color)
- Text Decoration: Underline

### Links

**Inline Link (Default)**
- Text Color: `{colors.link}` (`#578BFA`)
- Background: `{colors.canvas}` (`#EEF0F3`)
- Padding: `10px 16px`
- Font: CoinbaseSans, 16px, weight 400

**Inline Link Hover**
- Text Color: `#565656`
- Text Decoration: Underline

## 5. Layout Principles

### Spacing System

Base unit: `{spacing.xs}` = 8px. All spacing scales proportionally from this base.

- **`{spacing.xxs}`** (4px): Micro-spacing for tight component internals
- **`{spacing.xs}`** (8px): Minimal gaps, icon spacing
- **`{spacing.sm}`** (12px): Small component padding, adjacent elements
- **`{spacing.md}`** (16px): Standard component padding, section margins
- **`{spacing.lg}`** (24px): Larger section breaks, container padding
- **`{spacing.xl}`** (32px): Card padding, major section spacing

### Grid & Container

- **Max Width**: 1200px (measured at 1280px+ viewports)
- **Column Strategy**: Measured grid operates on 2-column layout across all tested breakpoints (375px to 1440px)
- **Section Padding X**: 0px across all breakpoints (full-width sections with internal padding via containers)
- **Breakpoint Collapse**: Navigation links (2 visible at 1280px+) collapse to 0 with toggle menu appearing at viewports below 1280px

### Whitespace Philosophy

The design employs generous whitespace to reduce cognitive load and emphasize trust. Sections are separated by full-width band changes (`{colors.canvas}` alternating with `{colors.surface-alt}`), creating visual breaks without borders. Component padding uses `{spacing.lg}` and `{spacing.xl}` liberally; text rarely sits tight against edges. This breathing room reinforces the platform's premium, approachable positioning.

### Border Radius Scale

- **`{rounded.none}`** (0px): Images, backgrounds with no rounding
- **`{rounded.xs}`** (56px): Cards and container elements
- **`{rounded.full}`** (9999px): Buttons and pill-shaped interactive elements

### Border Widths

Not explicitly measured as a distinct system; interactive elements use either no border (0px) or context-specific 1px strokes on focus/error states. Do not assume an uniform border weight scale exists beyond these measured values.

## 6. Depth & Elevation

The Coinbase design system employs **color-blocking** for depth rather than shadow layering. Elevation is achieved through surface color shifts and container segregation, not layered box-shadows.

| Level | Treatment | Use |
|---|---|---|
| Base (Flat) | No shadow | Primary surface, text, minimal containers |
| Surface Alt | Background shift to `{colors.surface-alt}` (`#FFFFFF`) | Elevated cards, modals, modal content |
| Canvas Band | Background shift to `{colors.canvas}` (`#EEF0F3`) | Section backgrounds, alternating containers |
| Toast/Modal | Z-index 100001 | Alerts, notifications, overlays |

**Shadow Philosophy**

The extraction revealed no meaningful shadow values (`boxShadow: "none"` on all measured components). Depth emerges from color contrast and layering, not blur or offset shadows. This reinforces the clean, flat-design aesthetic and ensures the UI remains accessible and crisp across all devices.

## 7. Do's and Don'ts

### Do

- **Use the primary blue** (`{colors.primary}` — `#0052FF`) for all primary call-to-action buttons and brand-critical moments
- **Maintain pill-shaped buttons** (`{rounded.full}` — 56px radius) for all primary interactions; secondary buttons match
- **Apply generous padding** (`{spacing.lg}` and `{spacing.xl}`) inside cards and containers to create breathing room
- **Bold display typography** with CoinbaseDisplay at large sizes (44px–80px) for hero sections and page headings
- **Alternate background colors** between `{colors.canvas}` and `{colors.surface-alt}` to create section separation without lines
- **Keep text colors consistent**: `{colors.ink}` for headings, `{colors.body}` for prose, `{colors.link}` for interactive text
- **Use CoinbaseSans for UI copy** (buttons, labels, nav) and CoinbaseText for body prose
- **Layer modals and toasts** at z-index 100001 for maximum visibility
- **Test focus states** with visible outlines using the brand blue (`#0052FF`) at 2px width for accessibility

### Don't

- **Avoid dark text on primary blue**: Always use `{colors.surface-alt}` (`#FFFFFF`) for text on `{colors.primary}` backgrounds
- **Don't invent shadow effects**: Color-blocking and surface shifts provide depth; resist adding box-shadows
- **Don't use rounded corners** smaller than `{rounded.xs}` (56px) for cards; buttons are always fully rounded (`{rounded.full}`)
- **Avoid gray text on `{colors.canvas}`**: Use `{colors.body}` (`#5B616E`) or darker for legibility
- **Don't mix font families within a component**: Display uses CoinbaseDisplay; buttons use CoinbaseSans; body uses CoinbaseText
- **Avoid centering large amounts of body text**: Left-align prose for readability
- **Don't create custom link colors**: Inline links are `{colors.link}` (`#578BFA`); hover becomes darker (`#565656`)
- **Avoid z-index values below the measured range**: Use only the established levels (1–7 for normal stacking; 100001 for modals)

## 8. Responsive Behavior

### Breakpoints

| Viewport | Column Width | Grid Cols | Nav Links Visible | Menu Toggle | Display Heading | Body | Section Padding X |
|---|---|---|---|---|---|---|---|
| 375px | 375px | 1 | 0 | Yes | 52px | 16px | 0px |
| 768px | 768px | 2 | 0 | Yes | 64px | 16px | 0px |
| 1024px | 1024px | 2 | 0 | Yes | 64px | 16px | 0px |
| 1280px | 1200px | 2 | 2 | No | 80px | 16px | 0px |
| 1440px | 1200px | 2 | 2 | No | 80px | 16px | 0px |

**Breakpoint Behavior**

- **Below 1280px**: Navigation links collapse (count drops to 0); hamburger menu toggle appears
- **1280px and above**: Full navigation menu becomes visible (2 links shown); toggle disappears
- **Display heading**: Grows from 52px (mobile) → 64px (tablet) → 80px (desktop)
- **Max container width**: Caps at 1200px; full-width sections use 0px padding
- **Column count remains 2** across all measured breakpoints

### Touch Targets

Minimum interactive element size (buttons, links, form controls):
- **Height**: 44px (small buttons) to 56px (primary buttons)
- **Width**: 100px minimum for button labels
- **Padding**: `{spacing.md}` (16px) horizontal to ensure comfortable touch targets

### Collapsing Strategy

- **Mobile (375–1024px)**: Single-column layout; navigation collapses to toggle menu; headings scale down to 52–64px
- **Desktop (1280px+)**: Multi-section layout with visible navigation; max width 1200px centered; headings reach 80px
- **Content reflow**: All sections maintain full width (0px padding-x) and stack vertically on mobile; desktop uses side-by-side cards and multi-column grids
- **Navigation**: Fully hidden on mobile (0 links visible); slides in via toggle. At 1280px, 2 primary links display inline

## 9. Agent Prompt Guide

### Quick Color Reference

- **Primary CTA & Brand**: Primary (`#0052FF`)
- **Page Background**: Canvas (`#EEF0F3`)
- **Card/Modal Surface**: Surface Alt (`#FFFFFF`)
- **Heading Text**: Ink (`#0A0B0D`)
- **Body Text**: Body (`#5B616E`)
- **Link Text**: Link (`#578BFA`)

### Iteration Guide

1. **All primary buttons must be pill-shaped** (`{rounded.full}` — 56px) with `{colors.primary}` background and white text
2. **Cards and containers** use `{rounded.xs}` (56px) with no shadow; rely on color shifts for depth
3. **Typography hierarchy strictly follows measured roles**: Display XL (80px) for heroes, Display MD (44px) for sections, Heading (20px) for subheadings, Body MD (16px) for copy
4. **Spacing adheres to the 8px base**: Use `{spacing.md}` (16px), `{spacing.lg}` (24px), `{spacing.xl}` (32px) for padding; avoid one-off values
5. **Background bands alternate**: Use `{colors.canvas}` and `{colors.surface-alt}` to separate sections; do not add borders
6. **Navigation collapses at 1280px**: Hide inline nav links below this breakpoint; show toggle menu instead
7. **Focus states require visible 2px outline** at `#0052FF` on all interactive elements for accessibility
8. **No shadows exist in this system**: Color-blocking and surface contrast provide all depth
9. **Font family assignment**: CoinbaseDisplay for display sizes, CoinbaseSans for UI/buttons, CoinbaseText for body prose
10. **Z-index layering**: Use 1–7 for normal stacking; jump to 100001 for modals/toasts to ensure visibility

## 10. Known Gaps

- **No semantic color ramp**: The site does not declare error, success, or warning states. No red/orange/green palette was measured. Status colors are absent from this design system.
- **No gradient or mesh assets**: The extraction found no gradients, linear blends, or decorative mesh backgrounds. All surfaces are solid colors.
- **Interaction states incompletely measured**: The extracted stylesheet records hover/active/focus/disabled state logic using CSS variables (`--inter-hover-bg`, `--inter-press-bg`, etc.), but the resolved values for these variables were not captured. Interaction behavior is declared but exact color shifts on state change cannot be guaranteed.
- **Shadows not implemented**: Despite Z-index and layering values being recorded, no box-shadow values appeared in the component measurements. Depth is achieved solely through color-blocking; subtle shadow effects may exist in production but were not detected.
- **Authentication-gated surfaces not analyzed**: This extraction covered the public landing page only. Logged-in dashboard, account settings, and wallet interfaces were not visited; their design may differ.
- **No dark mode extraction**: Only the light theme (measured background `#EEF0F3`, text `#0A0B0D`) was analyzed. If a dark mode exists, it was not captured.
- **Border-width not systematized**: Only measured focus states and context-specific 1px borders; a unified border-width scale was not declared.
- **3 accent colors unassigned**: `{colors.accent-1}` (`#0667D0`) and `{colors.accent-2}` (`#282B31`) have no measurable role in the site's UI. They may be decorative, reserved for future use, or used in surfaces not visited during extraction.
- **Opacity scale not exhaustive**: While disabled states show 50–80% opacity, a full opacity ramp (e.g., 25%, 50%, 75%, 100%) was not systematically captured.
- **Responsive breakpoint granularity**: Only 5 viewport widths were tested (375, 768, 1024, 1280, 1440px). Minor adjustments between 1024–1280px may exist but were not measured.