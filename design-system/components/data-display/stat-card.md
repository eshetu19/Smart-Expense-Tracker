# Financial Stat Card

## 1. Purpose

Displays a key financial metric with enough context for users to understand its meaning.

Use cases:
- Available balance
- Total income
- Total expenses
- Monthly spending
- Total savings
- Budget utilization
- Financial health score

## 2. Variants

- **Balance:** Displays the current available balance.
- **Income:** Highlights income for a defined period.
- **Expense:** Highlights expenses for a defined period.
- **Savings:** Displays accumulated savings or savings progress.
- **Comparison:** Shows a metric alongside a comparison with another period.
- **Compact:** Displays a smaller metric within a constrained layout.

## 3. Anatomy

1. Card container
2. Metric label
3. Optional leading icon
4. Primary financial value
5. Optional currency indicator
6. Optional comparison indicator
7. Optional supporting description
8. Optional trailing action

## 4. Content and Data Rules

- Every metric must have a clear label.
- Financial values must use consistent currency formatting.
- Use tabular numerals for aligned financial values.
- Define the reporting period where relevant.
- Distinguish current balance, income, expenses, and savings.
- Do not imply that income, expenses, and available balance are interchangeable.
- Comparison indicators must identify the comparison period.
- Percentage changes must use the correct baseline.
- Handle missing or unavailable data explicitly.
- Never display missing data as zero unless the actual value is zero.

## 5. Visual Treatment

- Give the primary financial value the strongest visual emphasis.
- Keep labels and supporting information visually secondary.
- Use emerald for positive income-related indicators where appropriate.
- Use coral for expense-related indicators where appropriate.
- Use neutral styling for ordinary financial values.
- Do not communicate financial meaning through color alone.
- Avoid excessive icons, badges, and decorative elements.

## 6. Behavior

- Update when the underlying financial data changes.
- Support loading and error states.
- Use tooltips when a metric needs additional explanation.
- Make comparison indicators understandable without relying on color.
- Only make the card interactive when there is a meaningful destination or action.

## 7. Responsive Behavior

- Adapt card width to the available grid.
- Allow financial values to scale or wrap without clipping.
- Preserve readable labels and supporting information.
- Stack metric cards on narrow screens.
- Avoid fixed heights that cause content overflow.

## 8. Accessibility

- Ensure the metric label and value are understandable together.
- Provide meaningful accessible names for interactive elements.
- Do not rely on color to communicate increases, decreases, or financial status.
- Maintain sufficient text contrast.
- Preserve logical reading order.

## 9. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.financial.income`
- `color.financial.expense`
- `color.financial.savings`
- `color.financial.neutral`
- `spacing.3`
- `spacing.4`
- `spacing.5`
- `borderRadius.lg`
- `fontSize.body`
- `fontSize.heading-3`
- `fontWeight.semibold`
- `elevation.none`

## 10. Validation Checklist

- [ ] Metric label and value are clearly distinguishable.
- [ ] Currency formatting is consistent.
- [ ] Reporting periods are explicit where necessary.
- [ ] Financial metrics have correct underlying definitions.
- [ ] Comparisons use valid baselines.
- [ ] Missing data is handled correctly.
- [ ] Loading and error states are supported.
- [ ] Responsive layouts prevent clipping.
- [ ] Color is not the only indicator of meaning.
- [ ] Uses design tokens consistently.