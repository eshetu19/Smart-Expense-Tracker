# Empty State

## 1. Purpose

Communicates when a section has no content to display and guides users toward a useful next step.

Use cases:
- No transactions recorded yet
- No budgets created
- No savings goals created
- No search results
- No data available for a selected reporting period

## 2. Variants

- First Use: Introduces a feature that has not been used yet.
- No Results: Appears when a search or filter returns no matches.
- No Data: Appears when information is unavailable for the selected period.
- Action Required: Explains what users need to do before content can appear.

## 3. Anatomy

1. Optional illustration or icon
2. Short title
3. Supporting description
4. Optional primary action
5. Optional secondary action

## 4. Content Guidelines

- Use clear, specific titles.
- Explain why the section is empty when that information is known.
- Give users a relevant next step.
- Keep descriptions concise.
- Use action labels that describe the actual outcome.
- Do not blame users for having no data.
- Do not imply an error when the empty state is expected.
- Do not confuse an empty state with a loading or error state.

Examples:

| Context | Title                    | Suggested Action |

| No transactions   | No transactions yet | Add transaction |
| No budgets        | No budgets created | Create budget |
| No goals          | Start saving toward a goal | Create goal |
| No search results | No matching transactions | Clear filters |
| No analytics data | No data for this period | Change date range |

## 5. Behavior

- Display only after confirming that the relevant content is genuinely empty.
- Provide actions appropriate to the current context.
- Preserve active filters when presenting no search results.
- Offer a way to clear or modify filters where appropriate.
- Do not display an empty state while data is still loading.
- Do not present missing data as a successful zero-value financial result unless that interpretation is correct.

## 6. Responsive Behavior

- Center or align content appropriately within its section.
- Keep illustrations and descriptions compact on mobile.
- Ensure action buttons remain accessible.
- Avoid excessive empty vertical space.

## 7. Accessibility

- Use a meaningful heading.
- Ensure supporting text explains the situation.
- Give action buttons descriptive accessible names.
- Provide meaningful alternative text for informative illustrations.
- Hide purely decorative illustrations from assistive technologies.
- Maintain readable contrast and logical focus order.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.brand.primary`
- `spacing.3`
- `spacing.4`
- `spacing.6`
- `borderRadius.lg`
- `fontSize.body`
- `fontSize.heading-3`

## 9. Validation Checklist

- [ ] Correctly distinguishes empty, loading, and error states.
- [ ] Explains why content is unavailable when known.
- [ ] Provides a relevant next action.
- [ ] Uses context-specific messaging.
- [ ] Handles search and filter empty states.
- [ ] Works on mobile and desktop.
- [ ] Meets accessibility requirements.
- [ ] Uses design tokens consistently.