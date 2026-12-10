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
    fontFamily: "Geist, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.11
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0em"
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.56
    letterSpacing: "0em"
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: "0em"
  caption:
    fontFamily: "Geist, ui-sans-serif, system-ui, -apple-system, sans-serif"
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

## Overview

**Creative North Star: "The Live Tally Sheet"**

AIVote is utilitarian, crisp, and immediate. Designed for live talks, meetups, and developer communities where a room watches responses arrive in real time, the interface strips away chrome so the question, the choices, and the moving numbers hold complete focus. Every surface rests on a high-contrast monochrome canvas—Paper White and Carbon Ink in light mode, Obsidian Canvas and Chalk Ink in dark mode—keeping structural UI quiet and legible at a glance.

Color enters the interface strictly as signal. Signal Blue marks an active vote selection and drives the live distribution and hourly velocity bars; Alert Red appears only for validation or submission failures. The system explicitly rejects heavy drop shadows, decorative gradients, and ornamental SaaS chrome in favor of flat surfaces, 1px hairline boundaries, and direct typographic hierarchy.

**Key Characteristics:**
- High-contrast monochrome structure paired with a single signal-blue telemetry accent
- Strictly flat surfaces separated by 1px hairline borders, dividers, and solid ink inversion
- Tabular numerals on every live vote count, percentage, and hourly tally
- Pill-shaped actions and status badges contrasted against softly rounded 8px form controls and vote rows
- Automatic light and dark theme adaptation via `prefers-color-scheme`

## Colors

The palette is a stark monochrome foundation with a single Signal Blue accent reserved for live data and active voter selection, plus a restrained semantic red for errors.

### Primary
- **Signal Blue** (`signal-blue` / `signal-blue-dark` in dark mode): Used exclusively for live distribution bar fills, hourly timeline bars, and the checked border state on voter radio rows.
- **Signal Blue Hover** (`signal-blue-hover` / `signal-blue-dark-hover` in dark mode): Interactive hover emphasis on individual bars in the hourly vote timeline.

### Neutral
- **Paper White** (`paper-white`) & **Obsidian Canvas** (`obsidian-canvas`): Full-page canvas backgrounds in light and dark mode, also used as inverted text inside primary buttons.
- **Carbon Ink** (`carbon-ink`) & **Chalk Ink** (`chalk-ink`): Primary text ink and the solid fill for primary pill buttons.
- **Slate Muted** (`slate-muted` / `slate-muted-dark`): Supporting copy, hero lead text, poll status labels in lists, vote count/percentage readouts, and chart captions or axis timestamps.
- **Hairline Border** (`hairline-border` / `hairline-border-dark`): 1px structural strokes on secondary buttons, text inputs, status badges, vote option rows, and the timeline baseline.
- **Track Surface** (`track-surface` / `track-surface-dark`): Unfilled horizontal progress bar tracks and 1px horizontal dividers between rows in the poll list.

### Semantic
- **Alert Red** (`alert-red` / `alert-red-dark`): Inline validation and Server Action error messages (`role="alert"` and failed `<output>` feedback).

### Named Rules
**The Signal-Only Accent Rule.** Signal Blue is reserved for active vote selection and live telemetry bars—never for generic navigation links, page chrome, or primary CTA fills, which stay monochrome ink.

## Typography

**Display & Body Font:** Geist (`next/font/google`, mapped to `--font-sans` with `ui-sans-serif, system-ui, -apple-system, sans-serif` fallback)
**Mono Font:** Geist Mono (`next/font/google`, mapped to `--font-mono` with `ui-monospace, SFMono-Regular, Menlo, monospace` fallback)

**Character:** Direct, geometric sans-serif typography with crisp semibold headings and zero decorative flourishes. Numeric stability is enforced via `tabular-nums` wherever live vote counts update.

### Hierarchy
- **Display** (weight `600`, `2.25rem` / `36px`, tight `-0.025em` tracking): Landing hero headline and the large live total-votes readout on the poll management screen (`tabular-nums`).
- **Headline** (weight `600`, `1.5rem` / `24px`): Primary page titles (`My polls`, `New poll`, `Sign in`) and the poll question heading on both `/p/[pollId]` and `/dashboard/[pollId]`.
- **Title** (weight `600`, `1.125rem` / `18px`): Section subheadings (`Live results`, `Distribution`, `Votes over time`). Regular weight (`400`) at `1.125rem` is used for the landing hero lead paragraph.
- **Body** (weight `400`, `1rem` / `16px`): Default prose, poll option labels, list items, and button labels.
- **Label** (weight `400`, `0.875rem` / `14px`): Header navigation links, form field labels, status badges, option count/percentage readouts, timeline captions, and error messages.
- **Caption** (weight `400`, `0.75rem` / `12px`): Timeline start and end axis timestamps.

### Named Rules
**The Steady Tally Rule.** Every live numeric readout—total votes, per-option counts, percentages, and tabular hourly breakdowns—must apply `tabular-nums` so numbers never jitter horizontally as votes arrive.

## Layout

AIVote uses a single-column centered reading and operating frame capped at `672px` (`max-w-2xl`) for both the global header and main content area, with `24px` horizontal padding (`px-6`). The header sits at `16px` vertical padding (`py-4`) and main content at `32px` vertical padding (`py-8`). Focused authentication forms narrow further to `384px` (`max-w-sm`).

Vertical spacing follows a clean 4px-based rhythm: `64px` top/bottom breathing room on the landing hero, `32px` between major functional blocks (voting form vs. live results; admin controls vs. total, distribution, and timeline), `24px` between page title and content, `12px`–`16px` inside forms and flex control rows, and `8px` between stacked radio options or poll inputs. Control toolbars wrap naturally (`flex-wrap`) on narrow viewports without dedicated breakpoint overrides.

## Elevation & Depth

Strictly flat with hairline boundaries. The system contains zero `box-shadow` declarations at rest or on interaction. Visual hierarchy and containment are communicated through three mechanisms: `1px` hairline borders (`hairline-border`), `1px` row dividers (`track-surface`), and high-contrast solid ink inversion (`carbon-ink` fill with `paper-white` text) for primary actions. Subtle background fills appear only on chart tracks (`track-surface`) to anchor live bar proportions.

### Named Rules
**The Zero-Shadow Rule.** Surfaces remain flat across all states. Never introduce drop shadows, glass blur, or elevated floating cards to separate sections; use whitespace, `1px` hairlines, or ink inversion instead.

## Shapes

The form language deliberately pairs two distinct corner geometries to separate actions from containers:

- **Full pills (`9999px` radius):** Reserved for primary and secondary buttons, poll lifecycle status badges (`draft`, `open`, `closed`), and horizontal live distribution bars.
- **Softly rounded rectangles (`8px` radius):** Used for text inputs and interactive vote option rows, giving form targets a grounded, structured silhouette.
- **Top-rounded histogram bars (`4px` top corners):** Used on the vertical hourly vote timeline bars resting flush on a `1px` horizontal baseline.

## Components

Direct and functional—pill actions for clear hit targets, crisp 8px containers for form inputs and vote rows, and smoothly animated bars for live telemetry.

### Buttons
- **Shape:** Full pill (`9999px` radius), horizontal padding `20px`, vertical padding `8px`.
- **Primary:** Solid `carbon-ink` background with `paper-white` text (inverted in dark mode). Used for the single main action per screen (`Create a poll`, `New poll`, `Create draft`, `Publish`, `Vote`, `Sign in`).
- **Secondary:** Transparent background with a `1px` `hairline-border` stroke and `carbon-ink` text. Used for secondary or alternate actions (`Continue with Google`, `Create account`, `Close poll`).
- **Text / Inline Action:** Underlined `14px` text (`Add option`, `Sign in`, `My polls`, `Sign out`, public share link) with zero chrome.
- **Disabled:** Reduced to `50%` opacity (`opacity: 0.5`) during pending Server Actions or transitions.

### Badges
- **Style:** Full pill (`9999px` radius), `1px` `hairline-border` stroke, transparent background, `4px 12px` padding, `14px` capitalized text (`draft`, `open`, `closed`).

### Inputs / Fields
- **Style:** Softly rounded rectangle (`8px` radius), `1px` `hairline-border` stroke, transparent background, `8px 12px` padding, paired with a stacked `14px` label (`4px` gap).
- **Error:** Inline `14px` `alert-red` message rendered below the form with `role="alert"`.

### Navigation
- **Style:** Single-row `672px` header with the semibold `AIVote` wordmark pinned left and right-aligned `14px` underlined links (`Sign in` when signed out; `My polls` and `Sign out` separated by `16px` when signed in).

### Vote Option Row (Signature Component)
- **Style:** Full-width clickable `<label>` styled as a softly rounded rectangle (`8px` radius) with `1px` `hairline-border`, `12px 16px` padding, and `12px` gap between a native radio input and option label.
- **Selected State:** Border shifts to `signal-blue` (`signal-blue-dark` in dark mode) via `:has(:checked)` with zero background fill clutter.

### Live Distribution & Hourly Timeline (Signature Component)
- **Distribution:** Stacked option rows (`12px` vertical gap). Each row pairs the option label on the left with `tabular-nums` `count · pct%` in `slate-muted` on the right, over an `8px` tall pill track (`track-surface`) with a `signal-blue` fill that animates width over `500ms`.
- **Hourly Timeline:** `128px` (`h-32`) tall bar chart covering up to the last 48 hours over a `1px` baseline. Bars use `4px` top rounding, `signal-blue` fill shifting to `signal-blue-hover` on hover, start/end `12px` timestamps below, and a native `<details>` "Show as table" toggle for accessible tabular inspection.

## Do's and Don'ts

### Do:
- **Do** keep primary CTAs monochrome (`carbon-ink` fill with `paper-white` text, inverted in dark mode) and reserve Signal Blue strictly for live data bars and checked vote states.
- **Do** apply `tabular-nums` to every live counter, percentage, and vote table column.
- **Do** preserve the single-column `672px` layout rhythm and `1px` hairline separation without adding shadows.
- **Do** provide an accessible tabular fallback (`<details>` table) alongside visual timeline charts.

### Don't:
- **Don't** add drop shadows, gradients, or decorative SaaS chrome to buttons, cards, or chart containers.
- **Don't** mix corner languages—keep buttons and status badges full pill (`9999px`) and inputs/vote rows softly rounded (`8px`).
- **Don't** introduce secondary accent hues or status colors beyond Signal Blue and Alert Red without updating the system.
- **Don't** fabricate placeholder metrics, logos, or testimonials in marketing or dashboard views.
