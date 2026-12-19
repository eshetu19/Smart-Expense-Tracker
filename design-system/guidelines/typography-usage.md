# Typography Usage Guidelines

## 1. Purpose

Define how typography tokens should be applied consistently across the Smart Personal Expense Tracker.

Typography should establish hierarchy, improve readability, and make financial information easy to scan and understand.

## 2. Typeface

Use **poppins** as the primary typeface.

Fallback stack:
`poppins, Arial, sans-serif`

Guidelines:
- Use the same typeface across the application.
- Avoid introducing additional font families without a clear requirement.
- Ensure the selected font weights are loaded correctly.
- Avoid synthetic font weights where the actual font file is available.

## 3. Type Hierarchy

Use the typography tokens defined in `tokens/typography.json`.

| Role | Token | Typical usage |

| Display | `fontSize.display` | Major financial highlights |
| Heading 1 | `fontSize.heading-1` | Page titles |
| Heading 2 | `fontSize.heading-2` | Major sections |
| Heading 3 | `fontSize.heading-3` | Card and subsection titles |
| Heading 4 | `fontSize.heading-4` | Smaller section headings |
| Body Large | `fontSize.body-large` | Important supporting content |
| Body | `fontSize.body` | Standard interface text |
| Label | `fontSize.label` | Form labels and controls |
| Caption | `fontSize.caption` | Supporting metadata |

Use the corresponding weight and line-height tokens rather than defining unrelated values.

## 4. Financial Typography

Financial values require clear visual hierarchy and consistent alignment.

Use the financial typography tokens for:
- Main account balance.
- Income and expense summaries.
- Transaction amounts.
- Budget totals.
- Savings goal amounts.
- Analytics metrics.

Guidelines:
- Give the most important financial value appropriate visual prominence.
- Use tabular numerals for amounts and other comparable numerical data.
- Align related monetary values consistently.
- Preserve readable currency symbols and decimal values.
- Avoid making every financial value visually prominent.

Use:

`font-variant-numeric: tabular-nums;`

## 5. Text Hierarchy

Apply hierarchy consistently:

- Page titles should be more prominent than section titles.
- Section titles should be more prominent than supporting content.
- Body text should remain comfortable to read.
- Captions should be reserved for secondary information.
- Labels should clearly identify controls and data fields.

Do not skip heading levels merely to achieve a desired visual size.

## 6. Font Weights

Use the defined weight tokens:

- Regular (400): body text and descriptions.
- Medium (500): labels, controls, and emphasized values.
- Semibold (600): headings and important content.
- Bold (700): major financial highlights and strong emphasis.

Avoid excessive bold text.

## 7. Line Height and Letter Spacing

- Use the line-height values defined in the typography tokens.
- Maintain comfortable spacing between lines.
- Use tighter letter spacing only for designated large headings.
- Avoid applying tight tracking to small labels or dense financial data.
- Ensure multi-line headings remain readable.

## 8. Responsive Typography

Use the responsive typography adjustments defined in the typography foundation.

Guidelines:
- Reduce large display and heading sizes on narrow screens where necessary.
- Preserve readable body text.
- Prevent long financial values from overflowing.
- Allow headings to wrap naturally.
- Avoid shrinking important financial information excessively.

## 9. Accessibility

- Maintain sufficient text contrast.
- Do not communicate hierarchy through font size alone.
- Avoid unnecessarily small text.
- Preserve readable line spacing.
- Use semantic heading elements in implementation.
- Ensure labels remain associated with their respective controls.
- Support browser zoom and text resizing.

## 10. Prohibited Practices

Avoid:
- Arbitrary font sizes and weights.
- Mixing unrelated typefaces.
- Using captions for essential information.
- Excessive font-weight variation.
- Inconsistent financial number formatting.
- Using typography size as the only way to communicate meaning.

## 11. Validation Checklist

- [ ] poppins is used consistently.
- [ ] Typography tokens are used instead of arbitrary values.
- [ ] Heading hierarchy is consistent.
- [ ] Financial typography is applied appropriately.
- [ ] Tabular numerals are used for comparable numerical values.
- [ ] Line height and letter spacing follow the type system.
- [ ] Responsive typography remains readable.
- [ ] Accessibility requirements are considered.