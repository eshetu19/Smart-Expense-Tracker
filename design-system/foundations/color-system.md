Color System — Smart Personal Expense Tracker



1. Purpose

The color system establishes the visual identity and semantic color language of the application.

It must provide:

- Strong visual hierarchy.
- Consistent financial data representation.
- Clear interaction and status feedback.
- Accessible contrast.
- Support for light and dark themes.

2. Color Philosophy

The application follows a professional fintech visual direction.

The visual language combines:

- Navy for trust, stability, and primary identity.
- Emerald for positive financial indicators and income.
- Coral for expense indicators and relevant negative states.
- Neutral colors for structure, readability, and visual balance.
- Amber for warnings and attention.

Colors must communicate meaning consistently rather than being used decoratively.

3. Initial Primitive Palette

## Primary — Navy

Token   | Value  | Intended use
Navy 950| #101C2C| Deep dark-theme background
Navy 900| #142D4E| Primary brand color
Navy 800| #1B2B40| Dark-theme surface

## Secondary — Emerald

Token        | Value  | Intended use
Emerald 600  | #16A36A| Income and positive indicators

## Accent — Coral

Token     | Value  | Intended use
Coral 500 | #E45B64| Expense indicators

## Accent — Amber

Token    | Value  | Intended use
Amber 500| #E9A23B| Warnings and attention

## Neutral Palette

Token      | Value  | Intended use
White      | #FFFFFF| Surface
Neutral 50 | #F7F9FC| Light-theme background
Neutral 500| #64748B| Secondary text

Additional neutral shades must be established for borders, dividers, disabled elements, and other surface levels.

4. Semantic Color Architecture

Primitive colors must be mapped to semantic roles.

Brand

- Primary
- Primary hover
- Primary active
- Primary foreground

Background

- Page background
- Surface
- Elevated surface
- Subtle surface

Text

- Primary text
- Secondary text
- Muted text
- Inverse text

Borders

- Default border
- Subtle border
- Strong border
- Focus border

Financial

- Income
- Expense
- Savings
- Neutral financial movement

Status

- Success
- Warning
- Error
- Information

5. Financial Color Rules

- Income uses emerald.
- Expenses use coral.
- Savings progress uses an appropriate positive or neutral treatment.
- Warnings use amber.
- Negative financial changes must be visually distinguishable.
- Expense color must not imply that spending itself is inherently bad.
- Financial meaning must never depend on color alone.

Every financial indicator should also have a label, icon, sign, or other meaningful visual cue.

6. Theme Strategy

Light Theme

Initial direction:

- Page background: #F7F9FC
- Surface: #FFFFFF
- Primary brand: #142D4E
- Secondary text: #64748B

Dark Theme

Initial direction:

- Page background: #101C2C
- Surface: #1B2B40
- Text: Light neutral colors
- Financial semantic colors: Adjusted for sufficient contrast.

Dark-theme colors must be independently validated rather than mechanically reused from the light theme.

7. Accessibility Requirements

- Normal text must meet WCAG AA contrast of at least 4.5:1.
- Large text must meet at least 3:1.
- Meaningful UI components and graphical indicators must meet applicable non-text contrast requirements.
- Focus indicators must be clearly visible.
- Do not communicate success, failure, income, or expenses through color alone.
- Test both themes independently.

8. Usage Restrictions

- Do not introduce arbitrary hex values into individual screens.
- Prefer semantic tokens over primitive palette references in components.
- Do not use brand colors indiscriminately.
- Avoid excessive use of saturated colors.
- Maintain sufficient contrast between text, surfaces, and interactive elements.
- Document new color requirements before introducing new tokens.

9. Validation Checklist

- [ ] Primitive palette reviewed.
- [ ] Semantic roles defined.
- [ ] Light theme validated.
- [ ] Dark theme validated.
- [ ] Financial semantics validated.
- [ ] Text contrast checked.
- [ ] Component contrast checked.
- [ ] Disabled and focus states defined.
- [ ] Color usage consistent across all  modules.

