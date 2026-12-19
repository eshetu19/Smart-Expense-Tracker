# Sidebar Navigation

## 1. Purpose

Provides primary navigation between the main sections of the expense tracker.

Primary destinations:
- Dashboard
- Transactions
- Budgets
- Analytics
- Goals

Additional destinations or controls may include:
- Settings
- User profile
- Sign out

## 2. Anatomy

1. Sidebar container
2. Brand logo or application name
3. Primary navigation group
4. Navigation items
5. Optional group labels
6. Active navigation indicator
7. Optional secondary navigation group
8. User profile area

## 3. Variants

- Expanded: Displays icons and navigation labels.
- Collapsed: Displays icons only, with accessible labels and tooltips.
- Mobile: Uses a compact navigation pattern appropriate to narrow screens.

## 4. Navigation Item States

- Default
- Hover
- Active
- Focus
- Disabled, only when a destination is genuinely unavailable

The active state must clearly identify the current destination.

## 5. Behavior

- Selecting an item navigates to its corresponding section.
- The active item updates when the current route changes.
- Preserve the expanded or collapsed preference when appropriate.
- Provide tooltips for collapsed icon-only navigation.
- Avoid navigation items that lead to unfinished or unavailable destinations.
- Keep navigation labels consistent with page titles.
- Do not use the sidebar for frequently changing contextual filters.

## 6. Responsive Behavior

- Desktop: Use the expanded sidebar as the primary navigation pattern.
- Tablet: Allow the sidebar to collapse when content requires more space.
- Mobile: Replace the desktop sidebar with a suitable compact navigation pattern, such as a navigation drawer or bottom navigation.
- Ensure the main content resizes correctly when the sidebar changes state.
- Avoid overlapping page content.

## 7. Accessibility

- Use semantic navigation landmarks.
- Provide descriptive labels for navigation links.
- Identify the current page programmatically.
- Support keyboard navigation.
- Maintain visible focus indicators.
- Ensure collapsed items remain accessible to screen readers.
- Do not communicate the active destination through color alone.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.background.canvas`
- `color.text.primary`
- `color.text.secondary`
- `color.brand.primary`
- `color.brand.primary-subtle`
- `color.border.subtle`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `fontSize.body`
- `fontWeight.medium`
- `elevation.none`

## 9. Validation Checklist

- [ ] All primary destinations are represented.
- [ ] Active navigation state matches the current route.
- [ ] Expanded and collapsed states are defined.
- [ ] Mobile navigation behavior is defined.
- [ ] Navigation labels are consistent.
- [ ] Tooltips support collapsed navigation.
- [ ] Keyboard and screen-reader navigation work.
- [ ] Sidebar behavior does not obstruct page content.
- [ ] Uses design tokens consistently.