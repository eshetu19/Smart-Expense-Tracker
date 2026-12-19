# Pagination

## 1. Purpose

Allows users to navigate through large collections of records in manageable sections.

Use cases:
- Transaction history
- Filtered transaction results
- Large data tables
- Paginated financial reports

## 2. Anatomy

1. Pagination container
2. Previous-page control
3. Page number controls
4. Current-page indicator
5. Next-page control
6. Optional first and last page controls
7. Optional page-size selector
8. Optional results summary

## 3. Variants

- Standard: Previous, page numbers, and next.
- Compact: Previous and next controls with a current-page indicator.
- With Page Size: Includes a control for selecting records per page.
- Mobile: Simplified controls optimized for narrow screens.

## 4. States

- Default
- Current page
- Hover
- Focus
- Disabled
- Loading, when page navigation is in progress

Previous must be disabled on the first page. Next must be disabled on the last page.

## 5. Behavior

- Navigate to the selected page.
- Update the displayed records when the page changes.
- Preserve active filters and sorting when navigating.
- Reset to the first page when a filter change makes the current page invalid.
- Prevent navigation beyond available pages.
- Provide a clear indication of the current page.
- When page size changes, apply a predictable navigation rule.
- Avoid displaying page-number controls when pagination is unnecessary.
- Do not show pagination for an empty result set.

## 6. Results Information

When useful, display a summary such as:

"Showing 21–40 of 128 transactions."

The displayed range must reflect the actual records returned, not an assumed page size.

## 7. Responsive Behavior

- Reduce the number of visible page numbers on smaller screens.
- Use compact previous and next controls where appropriate.
- Preserve the current-page indicator.
- Ensure controls have adequate touch targets.
- Avoid horizontal overflow.

## 8. Accessibility

- Use a semantic navigation landmark with an accessible pagination label.
- Provide descriptive names for previous and next controls.
- Identify the current page programmatically.
- Use disabled states correctly.
- Support keyboard navigation.
- Maintain visible focus indicators.

## 9. Design Token Dependencies

- `color.background.surface`
- `color.background.surface-secondary`
- `color.text.primary`
- `color.text.secondary`
- `color.brand.primary`
- `color.border.default`
- `spacing.2`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `fontSize.body`
- `fontWeight.medium`

## 10. Validation Checklist

- [ ] Current page is clearly identified.
- [ ] Previous and next controls respect page boundaries.
- [ ] Filters and sorting persist appropriately.
- [ ] Page-size changes behave predictably.
- [ ] Results summary reflects actual records.
- [ ] Empty and unnecessary pagination states are handled.
- [ ] Responsive controls remain usable.
- [ ] Keyboard and screen-reader accessibility are supported.
- [ ] Uses design tokens consistently.