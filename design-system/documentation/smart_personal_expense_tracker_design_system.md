---
name: "Smart Personal Expense Tracker"
description: "Calm, trustworthy personal-finance design system built on Navy 900, crisp neutral surfaces, Emerald income, and Coral expense semantics with Poppins typography."
---

## Overview

Smart Personal Expense Tracker is a calm, trustworthy personal-finance web and mobile application designed for adults managing daily income, expenses, accounts, budgets, savings goals, recurring transactions, reports, and notifications.

The aesthetic is **Corporate / Modern** with high-clarity financial precision: crisp white cards with thin 1px borders over a soft cool-neutral canvas (`#F7F9FC`), anchored by authoritative Navy 900 (`#142D4E`) for primary actions and brand identity. Financial values use tabular numerals (`tabular-nums`) and are right-aligned in tables. No gratuitous gradients, no heavy shadows, and no color-only status indicators.

## Colors

The palette pairs authoritative Navy (`#142D4E`) with calm Neutral surfaces (`#F7F9FC` canvas, `#FFFFFF` cards) and clear semantic accents: Emerald (`#16A36A` / `#108B58`) for income and savings, Coral (`#E45B64` / `#DD5661`) for expenses and destructive actions, and Amber (`#C47A15`) for budget warnings.

- **Primary:** Navy 900 (`#142D4E`), hover Navy 800 (`#1B2B40`), active Navy 700 (`#243D59`).
- **Income / Savings:** Emerald 600 (`#16A36A`), Emerald 700 (`#108B58`), subtle Emerald 50 (`#F0FBF4`).
- **Expenses / Errors:** Coral 500 (`#E45B64`), Coral 600 (`#DD5661`), subtle Coral 50 (`#FEF3F4`).
- **Warning:** Amber 700 (`#C47A15`), subtle Amber 50 (`#FEF9EF`).
- **Dark Mode:** Navy 950 (`#0B172A`) canvas, Navy 800 (`#1B2B40`) surfaces, Navy 900 (`#142D4E`) secondary surfaces, Neutral 50 (`#F7F9FC`) primary text, and Navy 700 (`#243D59`) borders.

```yaml
colors:
  primary-hover: "#1B2B40"
  primary-active: "#243D59"
  navy-950: "#0B172A"
  navy-900: "#142D4E"
  navy-800: "#1B2B40"
  navy-700: "#243D59"
  text-secondary: "#64748B"
  text-tertiary: "#78869A"
  border-subtle: "#E9EDF2"
  border-default: "#E2E8F0"
  border-strong: "#CBD5E1"
  income: "#16A36A"
  income-dark: "#108B58"
  income-text: "#006D44"
  income-subtle: "#F0FBF4"
  expense: "#E45B64"
  expense-dark: "#DD5661"
  expense-text: "#AB313D"
  expense-subtle: "#FEF3F4"
  warning: "#C47A15"
  warning-text: "#895200"
  warning-subtle: "#FEF9EF"
  light:
    primary: "#142D4E"
    on-primary: "#FFFFFF"
    canvas: "#F7F9FC"
    surface: "#FFFFFF"
    surface-secondary: "#E9EDF2"
    on-surface: "#111827"
    border: "#E2E8F0"
  dark:
    primary: "#142D4E"
    on-primary: "#FFFFFF"
    canvas: "#0B172A"
    surface: "#1B2B40"
    surface-secondary: "#142D4E"
    on-surface: "#F7F9FC"
    border: "#243D59"
```

## Typography

All UI copy uses **Poppins** with Arial fallback. Weights are restricted to `400` (regular), `500` (medium), `600` (semibold), and `700` (bold). All currency amounts, percentages, counts, and table figures must apply `tabular-nums` so columns align vertically.

```yaml
typography:
  display:
    fontFamily: "Poppins"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  heading-1:
    fontFamily: "Poppins"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  heading-2:
    fontFamily: "Poppins"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  heading-3:
    fontFamily: "Poppins"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  heading-4:
    fontFamily: "Poppins"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  caption:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a fixed left sidebar (`240px` expanded, collapsible at tablet) paired with a flexible main content area capped at `1440px` max width and `32px` page padding. Mobile (`390px`) uses `16px` page padding, a compact top bar, and a 5-item bottom navigation bar (`Dashboard`, `Transactions`, `Add`, `Analytics`, `More`) with at least `44px` touch targets.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 40px
  5xl: 48px
  6xl: 64px
  7xl: 80px
```

## Elevation & Depth

Elevation relies on **low-contrast 1px outlines** (`border-default` `#E2E8F0` in light mode, `border-dark` `#243D59` in dark mode) and tonal surface separation (`#F7F9FC` canvas vs `#FFFFFF` cards). Standard cards carry no heavy shadow. Only modal dialogs, drawers, and popovers use a restrained large shadow to separate floating layers from the page.

## Shapes

Consistent, restrained corner radii distinguish interactive controls from containers:
- Inputs and buttons: `8px` (`rounded` / `DEFAULT`), heights `32px` / `40px` / `48px` for buttons and `36px` / `44px` / `48px` for inputs.
- Cards: `12px` (`rounded-md`), `20px` padding, `1px` border.
- Dialogs and sheets: `16px` (`rounded-lg`), `24px` padding.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated (`100ms` for hover/focus state changes, `200ms` for drawers and dialogs). Honor `prefers-reduced-motion` and animate only `opacity`, `transform`, and color properties.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Calm, direct, and trustworthy. Avoid hype, exclamation marks, or speculative financial advice.
- **Terminology:** Use verified domain terms (`Income`, `Expense`, `Account`, `Category`, `Tag`, `Budget`, `Savings Goal`, `Recurring`, `Report`). Never claim unsupported bank sync, OCR scanning, AI advice, or cloud backup.
- **Numbers & Dates:** Format currency with 2 decimal places (`$4,250.00`) and `tabular-nums`. Align numeric table columns right.
- **Status Labels:** Always pair semantic colors (Emerald, Coral, Amber) with explicit text labels and icons (`COMPLETED`, `PENDING`, `FAILED`, `CANCELLED`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Do's and Don'ts

- **Do:** Use `tabular-nums` on every financial value, balance, percentage, and table amount.
- **Do:** Pair status colors with text labels and icons so status is never color-only.
- **Do:** Keep cards at `12px` radius with `20px` padding and `1px` border, without heavy drop shadows.
- **Don't:** Use arbitrary hex values or generic Tailwind colors in screens; use only tokens from `tailwind.config.js`.
- **Don't:** Invent bank linking, account transfers, OCR receipt scanning, AI financial-health scores, or cloud backup/restore.
