# Responsive Behavior Guidelines

## 1. Purpose

Define how the Smart Personal Expense Tracker adapts across desktop, tablet, and mobile devices.

Responsive behavior should preserve content hierarchy, functionality, readability, and accessibility across screen sizes.

## 2. Breakpoints

Use the breakpoint tokens defined in `tokens/breakpoints.json`.
.................................
| Breakpoint | Minimum viewport |
.................................
| Mobile     | 0px              |
| Tablet     | 768px            |
| Desktop    | 1024px           |
| Wide       | 1280px           |
.................................
These breakpoints are initial system values. Adjust them only when actual content behavior requires it.

## 3. Layout Adaptation

### Desktop

- Use the full application navigation.
- Display dashboard metrics in a multi-column layout.
- Use available horizontal space efficiently.
- Keep related charts and data sections aligned.
- Preserve consistent page padding.

### Tablet

- Collapse or adapt the sidebar when necessary.
- Reduce the number of columns in card layouts.
- Reorganize chart sections when horizontal space becomes limited.
- Preserve access to primary actions and filters.

### Mobile

- Use a compact navigation pattern.
- Stack cards and major content sections vertically.
- Prioritize important financial metrics.
- Keep primary actions accessible.
- Prevent content from overflowing horizontally.
- Use appropriately sized controls.

## 4. Navigation

- Desktop: expanded sidebar with clear navigation labels.
- Tablet: collapsible or compact navigation.
- Mobile: use the approved mobile navigation pattern.

Navigation must remain consistent across all application screens.

## 5. Cards and Data Display

- Reduce grid columns as available space decreases.
- Preserve consistent internal padding.
- Allow cards to grow vertically when content wraps.
- Prevent long financial values from overflowing.
- Maintain clear relationships between labels and values.

## 6. Forms

- Use full-width form controls when appropriate on mobile.
- Keep labels visible.
- Maintain comfortable spacing between fields.
- Avoid overly compressed form layouts.
- Ensure dropdowns, date pickers, and dialogs remain usable on small screens.

## 7. Tables and Transactions

For dense tabular information:
- Preserve important transaction details.
- Use a mobile-specific layout when a full table becomes difficult to read.
- Consider horizontal scrolling only when necessary.
- Keep critical values and transaction actions accessible.
- Avoid hiding essential information without providing an alternative.

## 8. Charts and Analytics

- Resize charts according to available space.
- Preserve readable labels and legends.
- Avoid excessive chart detail on narrow screens.
- Provide accessible text summaries.
- Ensure chart interactions work with touch and keyboard input.

## 9. Dialogs and Overlays

- Use appropriate width constraints on desktop.
- Adapt dialogs to smaller viewports.
- Use full-width or near-full-width surfaces when appropriate on mobile.
- Keep important actions visible and reachable.
- Prevent overlays from extending beyond the viewport.

## 10. Testing

Test layouts at:
- 375px mobile width.
- 768px tablet width.
- 1024px desktop width.
- 1280px wide viewport.

Also test intermediate widths to identify layout failures between breakpoints.

These are representative test sizes, not the only supported viewport dimensions.

## 11. Validation Checklist

- [ ] Breakpoint tokens are used consistently.
- [ ] Desktop layouts preserve the intended hierarchy.
- [ ] Tablet layouts adapt without losing functionality.
- [ ] Mobile layouts remain readable and usable.
- [ ] Navigation adapts appropriately.
- [ ] Cards and financial values do not overflow.
- [ ] Forms remain usable on small screens.
- [ ] Tables preserve access to important information.
- [ ] Charts remain understandable.
- [ ] Dialogs and overlays fit the viewport.
- [ ] Intermediate viewport widths are tested.
- [ ] Responsive behavior is consistent across screens.