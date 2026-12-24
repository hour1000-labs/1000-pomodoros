---
version: 2.0.0
name: Made of Minutes — Focus companion
description: A Pomodoro focus timer and practice tracker with a tomato companion.
colors:
  primary: "#18181B" # Ink
  secondary: "#F5F5F7" # Mist
  tertiary: "#CF3032" # Red
  card: "#FFFFFF" # Pure Card Paper
  border: "rgba(18, 17, 16, 0.08)" # Hairline Divider
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 56px
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: -0.04em
  display-sm:
    fontFamily: Manrope
    fontSize: 40px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.035em
  headline-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.03em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.025em
  headline-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.02em
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: -0.01em
  body-md:
    fontFamily: Manrope
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: -0.005em
  body-sm:
    fontFamily: Manrope
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  label-lg:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  label-md:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: 0.02em
  timer-lg:
    fontFamily: Manrope
    fontSize: 88px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.04em
    fontFeature: "'tnum' 1"
  timer-sm:
    fontFamily: Manrope
    fontSize: 64px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.035em
    fontFeature: "'tnum' 1"
rounded:
  none: 0px
  sm: 6px
  md: 10px
  lg: 24px
  xl: 20px
  full: 9999px
spacing:
  micro: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  section: 80px
  gutter-mobile: 16px
  gutter-desktop: 32px
  content-max: 1140px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 46px
  button-primary-hover:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
  card-default:
    backgroundColor: "{colors.card}"
    borderColor: "{colors.border}"
    borderWidth: 1px
    shadow: "0 1px 2px rgba(18, 17, 16, 0.03), 0 4px 12px rgba(18, 17, 16, 0.02)"
    rounded: "{rounded.lg}"
    padding: 24px
  pomodoro-unit:
    shape: modern-geometric-tomato
    fillColor: "{colors.tertiary}"
    outlineColor: "{colors.primary}"
  logo-mark:
    asset: companion-logo.svg
    size: 32px
    treatment: smiling tomato with transparent background
iconography:
  family: Lucide
  style: 2px rounded outline icons with familiar silhouettes
  color: "{colors.primary}"
---

# Made of Minutes

Great things are made of minutes. The main task on each screen should be clear even when the illustration is hidden. Use the 21 states in the approved walkthrough as the visual reference. Keep real saved values, session safeguards and the existing checkpoint ladder.

## Appearance and layout

Use Manrope with compact, heavy headings and tabular timer digits. Pair the small smiling mark with the full wordmark. Use white cards on mist with ink text and #CF3032 accents. In dark mode use #101012 for the canvas, #222226 for cards, #FAFAFA for text and #FF6665 for accents. Use 10px corners for rectangular controls and invert primary actions in dark mode. Give menus a 14px shell, 8px highlighted rows, visible checks and keyboard focus. Use a brief press response and respect reduced motion. Mark practiced dates with a continuous band and freezes with a snowflake. Reserve tomato units for the collection. Use 20–26px card corners and subtle shadows.

Keep the active destination bold on a tinted background. Reserve room below content for the five labeled destinations. Hide the dock during running and paused sessions. On narrow screens stack the companion above the task, wrap progress into rows of five and prioritize timer controls on short screens. Give controls at least 44px of touch space and visible keyboard focus.

## Practice and rewards

The headphone companion rests before starting, nods gently during practice and stops when paused. A smile acknowledges credited work. Reserve the gold medal for earned milestones. Honor system and in-app reduced motion, leaving all totals and actions available.

One full tomato equals 25 focused minutes. Fill partial fruit from the left, use red for completed fruit and outline future fruit. Label newly earned progress and manual activity. Keep the next checkpoint distinct from the full goal. A 1,000-tomato challenge takes 416h 40m. A 1,000-hour Journey takes 2,400 tomatoes.

A share preview uses the original earned time, Journey name, date, milestone, collection section and discreet signature. Keep the reason, reflections, private routes and Next steps out of public copy. Never publish automatically.
