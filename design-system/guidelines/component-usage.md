# Component Usage Guidelines

## 1. Purpose

Define consistent rules for selecting, composing, and implementing reusable components across the Smart Personal Expense Tracker.

Components should provide predictable behavior, consistent appearance, and accessible interactions.

## 2. Reuse Before Creating

Before creating a new component:

1. Check whether an existing component already serves the requirement.
2. Check whether an existing component supports the required variants.
3. Extend an existing component when the new behavior belongs to its responsibility.
4. Create a new component only when the requirement is genuinely distinct.

Avoid duplicate components that solve the same problem with different names.

## 3. Component Responsibilities

Each component should have a clear responsibility.

Examples:

- Button: triggers an action.
- Input: collects user input.
- Select: allows selection from available options.
- Dialog: presents focused content or decisions.
- Toast: communicates temporary feedback.
- Stat Card: displays a key metric.
- Transaction Item: presents a transaction summary.
- Data Table: organizes structured records.
- Chart Container: provides a consistent visualization surface.

Avoid combining unrelated responsibilities into one component.

## 4. Variants and Sizes

Use documented component variants and sizes.

Examples:
- Buttons: small, medium, large.
- Inputs: small, medium, large.
- Badges: semantic status variants.
- Cards: variants only when their visual or behavioral purpose differs.

Guidelines:
- Use variants to represent meaningful differences.
- Avoid creating variants for isolated screen-specific styling.
- Keep variant names consistent.
- Do not introduce arbitrary combinations that make components difficult to maintain.

## 5. Token Integration

Reusable components should consume design tokens.

Use:
- Semantic color tokens.
- Typography tokens.
- Spacing tokens.
- Border and radius tokens.
- Elevation tokens.
- Component-specific tokens where defined.

Avoid hardcoding colors, dimensions, and typography values that already have token equivalents.

## 6. Composition

Prefer composing smaller components to creating large components with unrelated responsibilities.

Examples:
- Stat Card = Card + Label + Financial Value + Supporting Information.
- Transaction Item = Icon + Transaction Details + Amount + Status, where applicable.
- Form Field = Label + Input + Helper Text or Error Message.
- Dialog = Overlay + Dialog Surface + Heading + Content + Actions.

Keep component boundaries understandable and reusable.

## 7. Interaction States

Interactive components should define appropriate states:

- Default
- Hover
- Focus
- Active or pressed
- Disabled
- Loading
- Error
- Success, where relevant

Only implement states that make sense for the component.

Do not make decorative elements appear interactive.

## 8. Accessibility

Components should:
- Support keyboard interaction where applicable.
- Provide accessible names and labels.
- Use semantic HTML elements.
- Maintain sufficient contrast.
- Communicate validation and status without relying on color alone.
- Expose appropriate states and values to assistive technologies.
- Preserve visible focus indicators.

## 9. Responsive Behavior

Reusable components should adapt to their available space.

Guidelines:
- Avoid fixed widths when flexible sizing is appropriate.
- Prevent text and financial values from overflowing.
- Preserve usable touch targets.
- Ensure menus, dialogs, and popovers remain accessible on smaller screens.
- Keep responsive behavior consistent across components.

## 10. Screen-Specific Composition

Screens may compose existing components differently to satisfy their requirements.

Examples:
- Dashboard combines Stat Cards, Charts, Transaction Items, and Cards.
- Transactions combines Filters, Inputs, Data Tables, and Pagination.
- Budgets combines Stat Cards, Progress Bars, and Alerts.
- Analytics combines Chart Containers, Stat Cards, and reporting controls.
- Goals combines Cards, Progress Bars, and financial values.

Do not create a separate reusable component simply because a component appears in a different screen.

## 11. Change Management

When modifying a shared component:

1. Identify every screen that uses it.
2. Check the impact of the proposed change.
3. Preserve existing behavior unless a change is intentional.
4. Update its documentation and variants when necessary.
5. Verify affected screens after implementation.

Avoid changing shared components to solve a local issue when a composition-level adjustment is sufficient.

## 12. Validation Checklist

- [ ] Existing components were checked before creating new ones.
- [ ] Each component has a clear responsibility.
- [ ] Variants represent meaningful differences.
- [ ] Components use design tokens.
- [ ] Composition avoids unnecessary complexity.
- [ ] Interactive states are documented.
- [ ] Accessibility requirements are satisfied.
- [ ] Responsive behavior is considered.
- [ ] Shared component changes are checked across affected screens.