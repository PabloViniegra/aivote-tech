---
name: AIVote
description: High-contrast monochrome live polling interface with signal-blue telemetry.
colors:
  signal-blue: "#2563eb"
  signal-blue-hover: "#1e40af"
  signal-blue-dark: "#60a5fa"
  signal-blue-dark-hover: "#bfdbfe"
  alert-red: "#b91c1c"
  alert-red-dark: "#f87171"
  paper-white: "#ffffff"
  carbon-ink: "#171717"
  obsidian-canvas: "#0a0a0a"
  chalk-ink: "#ededed"
  slate-muted: "#52525b"
  slate-muted-dark: "#a1a1aa"
  hairline-border: "#d4d4d8"
  hairline-border-dark: "#3f3f46"
  track-surface: "#e4e4e7"
  track-surface-dark: "#27272a"
typography:
  display:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.11
    letterSpacing: "-0.025em"
  hero-display:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0em"
  title:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.56
    letterSpacing: "0em"
  body:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: "0em"
  caption:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: "0em"
rounded:
  bar: "4px"
  control: "8px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "24px"
  xl: "32px"
  hero: "64px"
components:
  button-primary:
    backgroundColor: "{colors.carbon-ink}"
    textColor: "{colors.paper-white}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "8px 20px"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.carbon-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "8px 20px"
  input-text:
    backgroundColor: "transparent"
    textColor: "{colors.carbon-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
  badge-status:
    backgroundColor: "transparent"
    textColor: "{colors.carbon-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  nav-header:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.carbon-ink}"
    typography: "{typography.label}"
    padding: "16px 24px"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.slate-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "6px 8px"
  nav-link-current:
    textColor: "{colors.carbon-ink}"
    borderColor: "{colors.carbon-ink}"
    rounded: "{rounded.bar}"
  option-row:
    backgroundColor: "transparent"
    textColor: "{colors.carbon-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
  distribution-bar:
    backgroundColor: "{colors.signal-blue}"
    rounded: "{rounded.pill}"
    height: "8px"
---

# Design System: AIVote

<!-- impeccable:design-map -->
Name: AIVote
Colors: primary: signal-blue #2563eb; neutral: paper-white #ffffff; semantic: alert-red #b91c1c; primary: signal-blue-hover #1e40af; primary: signal-blue-dark #60a5fa (+11 more in the sidecar)
Fonts: Mona Sans (display, hero-display, headline, title, body, label, caption; h1/h2 at 115% width); Martian Mono (eyebrow, data, at 87.5% width)
Spacing: xs 4px, sm 8px, md 12px, base 16px, lg 24px, xl 32px, hero 64px
Radius: bar 4px, control 8px, pill 9999px
North Star: "The Live Tally Sheet"
Rules:
- The Signal-Only Accent Rule. Signal Blue is reserved for active vote selection and live telemetry bars—never for generic navigation links, page chrome, or primary CTA fills, which stay monochrome ink.
- The Steady Tally Rule. Every live numeric readout—total votes, per-option counts, percentages, and tabular hourly breakdowns—must apply `tabular-nums` so numbers never jitter horizontally as votes arrive.
- The Zero-Shadow Rule. Surfaces remain flat across all states.
Don't:
- Don't add drop shadows, gradients, or decorative SaaS chrome to buttons, cards, or chart containers.
- Don't mix corner languages—keep buttons and status badges full pill (`9999px`) and inputs/vote rows softly rounded (`8px`).
- Don't introduce secondary accent hues or status colors beyond Signal Blue and Alert Red without updating the system.
- Don't fabricate placeholder metrics, logos, or testimonials in marketing or dashboard views.
Do:
- Do keep primary CTAs monochrome (`carbon-ink` fill with `paper-white` text, inverted in dark mode) and reserve Signal Blue strictly for live data bars and checked vote states.
- Do apply `tabular-nums` to every live counter, percentage, and vote table column.
- Do keep reading and form flows (poll, new poll, manage poll) in the `672px` column; landing, dashboard and auth may use the `68rem` wide container (`max-w-wide`). Keep `1px` hairline separation without shadows.
- Do reserve `hero-display` (60px from `sm`, `display` below it) for the landing headline; every other page title uses `display`.
- Do use the neutral `surface` token (`#fafafa` / `#111113`) for flat callout panels, and the mono uppercase `eyebrow` utility for section labels.
- Do use the shared `btn-primary`, `btn-secondary` and `field` utilities from `globals.css` for buttons and inputs.
- Do use the `nav-link` utility for header text links: muted until hovered or current, with the current page marked by a 2px ink tally stroke (25% opacity preview on hover) instead of a filled pill.
- Do provide an accessible tabular fallback (`<details>` table) alongside visual timeline charts.
Full: .impeccable/design-full.md (read a section when you need its detail)
