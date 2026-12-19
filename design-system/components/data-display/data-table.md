# Data Table

## 1. Purpose

Organizes structured records into rows and columns so users can compare, scan, and manage data efficiently.

Use cases:
- Full transaction history
- Filtered transaction results
- Account transaction records
- Financial reports and detailed breakdowns

## 2. Anatomy

1. Table container
2. Optional table caption or title
3. Header row
4. Column headers
5. Data rows
6. Data cells
7. Optional row selection controls
8. Optional row actions
9. Optional pagination or load-more control
10. Optional empty and loading states

## 3. Column Design

Potential transaction table columns:

| Column | Content |

| Date        | Transaction date |
| Description | Merchant or transaction description |
| Category    | Transaction category |
| Account     | Associated account |
| Type        | Income or expense |
| Amount      | Transaction amount |
| Status      | Transaction status |
| Actions     | Available row actions |

Only include columns that are useful for the current screen width and user task.

## 4. Behavior

- Support sorting only for columns with meaningful sort behavior.
- Clearly indicate the active sort column and direction.
- Support row selection only when bulk actions are available.
- Keep row actions separate from sorting and selection controls.
- Preserve applied filters and sort order when navigating between pages where appropriate.
- Provide pagination or load-more behavior for large datasets.
- Display an appropriate empty state when no records match the current filters.
- Distinguish loading, empty, and error states.
- Do not silently discard user selections or filter settings.

## 5. Data Formatting

- Format dates consistently.
- Align financial amounts consistently, preferably to the right.
- Use tabular numerals for financial values.
- Display currency consistently.
- Distinguish income and expense through labels and visual treatment.
- Handle missing values explicitly.
- Do not substitute missing values with zero unless zero is the actual value.
- Keep status labels consistent with the transaction lifecycle.

## 6. Visual Treatment

- Use clear column headers.
- Maintain consistent row heights and cell padding.
- Use subtle dividers where they improve scanning.
- Provide restrained hover and selected-row states.
- Avoid excessive gridlines.
- Maintain clear alignment within each column.
- Keep important financial values visually prominent.

## 7. Responsive Behavior

- Prioritize essential columns on smaller screens.
- Use horizontal scrolling only when necessary and make it discoverable.
- Alternatively, present transaction records as structured cards on narrow screens when that better supports the task.
- Keep critical information such as description and amount visible.
- Prevent financial values from being clipped.
- Ensure row actions remain accessible.

## 8. Accessibility

- Use semantic table markup for tabular data.
- Associate headers with their corresponding columns.
- Provide accessible names for sorting and selection controls.
- Communicate sort direction to assistive technologies.
- Do not rely on color alone for status or transaction type.
- Maintain keyboard accessibility for interactive controls.
- Ensure focus indicators are visible.

## 9. Design Token Dependencies

- `color.background.surface`
- `color.background.surface-secondary`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `color.border.subtle`
- `color.financial.income`
- `color.financial.expense`
- `spacing.2`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `fontSize.body`
- `fontSize.caption`
- `fontWeight.medium`

## 10. Validation Checklist

- [ ] Columns represent useful and clearly defined information.
- [ ] Sorting behavior is understandable.
- [ ] Financial values are formatted and aligned consistently.
- [ ] Empty, loading, and error states are supported.
- [ ] Pagination or load-more behavior is defined.
- [ ] Selection and row actions work independently.
- [ ] Responsive behavior preserves essential information.
- [ ] Semantic table structure supports assistive technologies.
- [ ] Uses design tokens consistently.