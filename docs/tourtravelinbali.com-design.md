---
version: alpha
name: KSP Rent
description: A clean, travel-focused light system with bold typography, high-contrast CTAs, and bright lime accents over immersive photography.
colors:
  primary: "#AEEA00"
  primary-60: "#D7F57A"
  primary-20: "#F3FBD0"
  secondary: "#000000"
  tertiary: "#FFFFFF"
  neutral: "#F5F5F5"
  surface: "#FFFFFF"
  on-surface: "#000000"
  muted: "#6B6B6B"
  border: "#D9D9D9"
  error: "#D92D20"
typography:
  headline-display:
    fontFamily: Inter Variable
    fontSize: 68px
    fontWeight: 700
    lineHeight: 70.72px
    letterSpacing: -2.04px
  headline-lg:
    fontFamily: Inter Variable
    fontSize: 47px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.9px
  headline-md:
    fontFamily: Inter Variable
    fontSize: 33px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: 0px
  headline-sm:
    fontFamily: Inter Variable
    fontSize: 23px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  body-lg:
    fontFamily: Inter Variable
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: Inter Variable
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: Inter Variable
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: Inter Variable
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  label-md:
    fontFamily: Inter Variable
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: Inter Variable
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 2.16px
  overline:
    fontFamily: Inter Variable
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 2.16px
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 18px
  xl: 26px
  full: 9999px
spacing:
  xs: 6px
  sm: 16px
  md: 28px
  lg: 40px
  xl: 96px
  gutter: 24px
  section: 80px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 13px 16px
    height: 40px
  button-primary-hover:
    backgroundColor: "{colors.primary-60}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 13px 16px"
    height: 40px
  button-tertiary:
    backgroundColor: "transparent"
    textColor: "{colors.tertiary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 0px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    padding: 13px 16px
---
# KSP Rent

## Overview
This is a bright, conversion-focused travel brand that feels modern, direct, and approachable. The visual tone balances premium vacation imagery with practical service messaging, which makes the interface feel trustworthy without becoming formal or heavy. Large bold headings and highly visible lime CTAs indicate a strong emphasis on bookings and fast action. The layout is spacious, but the content density stays efficient, especially in the hero and navigation.

## Colors
- **Primary (#AEEA00):** A vivid lime green used for the most important conversion actions, small accent markers, and trust/benefit highlights. It gives the brand its energetic, memorable travel-agency feel.
- **Primary-60 (#D7F57A):** A softer lime tint for hover states, subtle emphasis, and layered accent backgrounds when the stronger green would feel too loud.
- **Primary-20 (#F3FBD0):** A pale lime wash for gentle callouts and light highlighted surfaces.
- **Secondary (#000000):** The strongest text and icon color for maximum clarity against white surfaces and photography overlays.
- **Tertiary (#FFFFFF):** White used for text on darker contexts, cards, and light UI surfaces.
- **Neutral (#F5F5F5):** A soft off-white used for page backgrounds and quiet separators where pure white would feel too stark.
- **Surface (#FFFFFF):** The primary canvas color for header, cards, pills, and interactive controls.
- **On-surface (#000000):** Default foreground color on light surfaces for labels, navigation, and controls.
- **Muted (#6B6B6B):** Supporting text for secondary information, metadata, and subdued navigation states.
- **Border (#D9D9D9):** Light neutral divider and outline color for pills, inputs, and subtle UI framing.
- **Error (#D92D20):** Reserved for validation and destructive states; not dominant in the observed homepage but needed for system completeness.

## Typography
Inter Variable is the sole type family and gives the site a crisp, contemporary, highly legible voice. Headlines are heavy and tight, with the largest display style using 68px/70.72px and negative tracking to create strong hero presence. Body text is clean and functional, with a practical 16px default and comfortable 24px line height for tour descriptions and supporting copy.

Label styles are more structured and often feel slightly compressed, especially the overline/label-sm treatment with 2.16px letter spacing. This uppercase-style tracking suits the small category line above the hero and similar utility UI. Use the heaviest weights for conversion-driven labels and CTA text, and reserve lighter weights for secondary text and link-like actions.

## Layout
The homepage uses a wide, fluid, edge-to-edge hero image with a centered content column anchored left-of-center. Navigation spans the top in a single horizontal row, while the hero content sits in a compact text block that overlays the image without boxing itself in. The result is a premium editorial layout that still feels easy to scan.

Spacing is generous and rhythmic, with clear jumps between the nav, eyebrow, headline, body copy, CTA row, and benefit list. Use the provided scale as a simple ladder: xs for icon/text gaps, sm for compact control spacing, md and lg for section grouping, and xl for major vertical separation. Section padding should feel broad and airy rather than dense; cards and controls should use moderate internal padding so the photography remains the dominant visual element.

## Elevation & Depth
The system is mostly flat, relying on contrast, layering, and photography rather than heavy shadows. On white surfaces, depth comes from light borders, rounded pills, and occasional subtle card shadow rather than dramatic elevation. The hero itself uses a dark overlay on imagery to ensure white text remains readable.

When depth is needed, keep it restrained and natural: soft shadowing, transparent outlines, and tonal separation are preferred over glossy or material-heavy effects. The interface should feel crisp and modern, not layered with multiple raised surfaces.

## Shapes
The shape language is friendly and pill-like, especially in the navigation language and primary buttons. The strongest recurring radius is the full rounded pill, which gives CTAs and language toggles a polished, approachable feel. Cards use a softer rounded rectangle, while images and large containers remain mostly unframed.

Overall, the system feels smooth rather than sharp. Use rounded-lg for content blocks and rounded-full for action controls, chips, and compact selectors. Avoid squared-off corners on interactive elements unless a utility control genuinely needs it.

## Components
Buttons should be high-visibility and compact. `button-primary` is the main booking action: lime fill, dark text, pill radius, and a 40px height with 13px 16px padding. `button-primary-hover` may brighten to the softer lime tint rather than changing shape or introducing shadows. `button-secondary` should remain understated and legible on white surfaces, while `button-tertiary` should be text-only for low-priority navigation or inline actions.

Primary actions should always feel immediate and obvious. Keep labels short, use medium-weight typography, and avoid oversized button heights that would disrupt the clean header rhythm. For icon buttons, retain the pill shape or use compact circular treatments with clear contrast.

Cards should use `card` styling: white surface, rounded-lg corners, 24px padding, and only a subtle shadow if needed. Card content should stay orderly and content-first, with enough breathing room to avoid competing with the hero imagery. If a card contains a heading and supporting text, keep the hierarchy simple and avoid dense nested borders.

Inputs should mirror the same visual softness as buttons: white background, rounded-full corners, and comfortable horizontal padding. Use dark text and restrained borders so fields remain readable over bright layouts. Validation states should be obvious but not visually aggressive; reserve error red for messages and outlines only.

Chips, small status pills, and language toggles should use the primary lime or quiet surface treatments. Eyebrow text and tiny meta labels should follow the overline style with wide letter spacing and uppercase feel. Icons should stay minimal and line-based, matching the clean utility aesthetic seen in the nav and benefit list.

## Do's and Don'ts
- Do keep the hero typography large, bold, and tightly tracked.
- Do use lime green sparingly for the most important actions and highlights.
- Do preserve the airy, photography-first composition with plenty of negative space around text.
- Do use pill-shaped controls for CTAs, toggles, and compact interactive elements.
- Don't introduce heavy shadows, glossy effects, or layered glassmorphism.
- Don't replace Inter Variable with decorative or condensed display fonts.
- Don't make body text too small or too light; clarity is part of the brand trust signal.
- Don't overuse the primary lime on large surfaces; it should accent, not overwhelm.