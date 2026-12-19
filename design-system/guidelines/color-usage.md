# Color Usage Guidelines

## 1. Purpose

Define consistent rules for applying the design system's color tokens across the product.

Color should communicate hierarchy, meaning, interaction, and financial context—not merely decorate the interface.

## 2. Use Semantic Tokens

Use semantic color tokens when designing components and screens.

Examples:
- `brand.primary` for primary brand actions.
- `background.canvas` for the main page background.
- `background.surface` for standard content surfaces.
- `text.primary` for important content.
- `text.secondary` for supporting information.
- `border.default` for standard boundaries.
- `financial.income` for income-related information.
- `financial.expense` for expense-related information.
- `status.success` for successful states.

Avoid referencing primitive palette values directly inside individual components unless defining or maintaining the token system itself.

## 3. Brand Color

Navy is the primary brand direction.

Use the primary brand color for:
- Primary actions.
- Selected navigation states.
- Important interactive elements.
- Brand emphasis.

Use hover and active semantic tokens for corresponding interaction states.

Do not use primary brand color on every element. Preserve visual hierarchy.

## 4. Financial Color

Use financial colors consistently:

| Meaning | Token |
|---|---|
| Income | `financial.income` |
| Expense | `financial.expense` |
| Savings | `financial.savings` |
| Neutral financial information | `financial.neutral` |

Guidelines:
- Never rely on color alone to communicate financial meaning.
- Pair financial colors with labels, icons, or clear numerical signs where appropriate.
- Use consistent meanings across cards, charts, tables, and transaction lists.
- Do not imply that every expense is inherently negative or undesirable.
- Keep savings visually distinct from income when the context requires it.

## 5. Status Colors

Use status tokens according to their semantic meaning:

- Success: completed or successful operations.
- Warning: conditions requiring attention.
- Error: failed operations or invalid input.
- Info: neutral informational messages.

Use subtle status backgrounds for alerts and supporting surfaces where appropriate.

Do not use status colors as general decoration.

## 6. Backgrounds and Surfaces

Maintain a clear visual hierarchy:

1. Canvas: main application background.
2. Surface: standard cards and content containers.
3. Surface secondary: grouped or secondary content.
4. Elevated surfaces: floating menus, dialogs, and overlays.

Use semantic surface tokens rather than introducing arbitrary background colors.

## 7. Text and Contrast

- Use primary text for essential information.
- Use secondary text for supporting information.
- Use tertiary text sparingly for less prominent content.
- Use inverse text only on appropriate contrasting surfaces.
- Do not use disabled text styling for important readable information.

Verify text contrast against its actual background.

Target WCAG 2.2 AA:
- Normal text: at least 4.5:1.
- Large text: at least 3:1.

Applicable non-text interface elements should meet the relevant contrast requirements.

## 8. Light and Dark Themes

Use semantic tokens so components can adapt to the active theme.

Guidelines:
- Do not hardcode light-theme colors into reusable components.
- Use the theme definitions in `tokens/themes.json`.
- Preserve semantic meaning across themes.
- Validate text, borders, icons, charts, and interactive states in both themes.
- Do not assume a color that works in light mode will remain accessible in dark mode.

## 9. Charts and Data Visualization

- Use consistent category colors across reporting views.
- Keep income and expense meanings consistent.
- Provide labels, legends, or tooltips.
- Do not communicate trends using color alone.
- Maintain sufficient contrast between adjacent chart elements.
- Avoid introducing new colors without a documented semantic purpose.

## 10. Prohibited Practices

Avoid:
- Arbitrary hexadecimal values in component styles.
- Using brand colors for unrelated semantic meanings.
- Inconsistent income and expense colors.
- Color-only error or success indicators.
- Low-contrast text and controls.
- Excessive use of saturated colors.
- Duplicating existing semantic tokens with new names.

## 11. Validation Checklist

- [ ] Components use semantic color tokens.
- [ ] Primitive colors are not unnecessarily hardcoded.
- [ ] Financial colors have consistent meanings.
- [ ] Status colors are used appropriately.
- [ ] Surface hierarchy is clear.
- [ ] Text and interface contrast are checked.
- [ ] Light and dark themes are both considered.
- [ ] Charts remain understandable without color alone.
- [ ] No unnecessary duplicate color values are introduced.