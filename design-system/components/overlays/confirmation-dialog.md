# Confirmation Dialog

## 1. Purpose

Requests explicit user confirmation before performing an important, destructive, or potentially irreversible action.

Use cases:
- Delete a transaction
- Delete a budget
- Delete a savings goal
- Remove an account
- Discard unsaved changes
- Confirm other consequential operations

## 2. Anatomy

1. Overlay backdrop
2. Dialog container
3. Optional status or warning icon
4. Title
5. Explanation of the action
6. Optional consequence description
7. Cancel action
8. Confirmation action

## 3. Variants

- Destructive: Confirms deletion or removal.
- Discard Changes: Confirms abandoning unsaved work.
- Important Action: Confirms a consequential operation.
- Standard Confirmation: Confirms an action that needs explicit approval.

## 4. Content Guidelines

- State exactly what action will happen.
- Identify the affected record when possible.
- Explain important consequences.
- Use direct, unambiguous language.
- Make the cancel action easy to identify.
- Use specific confirmation labels such as "Delete transaction" instead of generic labels such as "OK".
- Avoid alarming language for routine operations.

## 5. Behavior

- Open only after the user initiates the relevant action.
- Never execute the action before confirmation.
- Cancel must close the dialog without performing the operation.
- Confirmation must trigger the intended operation.
- Show a loading state while the operation is processing.
- Prevent duplicate submissions.
- Close only after the operation succeeds, unless the flow explicitly requires another result state.
- Display an error if the operation fails.
- Preserve the underlying record when an operation fails.
- Handle dependent records and constraints according to product rules.

## 6. Visual Treatment

- Use destructive styling for destructive confirmation actions.
- Keep the cancel action visually secondary.
- Use warning or error icons only when they add meaningful context.
- Do not rely on color alone to communicate consequences.
- Keep the dialog compact and focused.

## 7. Responsive Behavior

- Fit within the available viewport.
- Maintain readable content and clear action labels.
- Stack actions vertically when appropriate on narrow screens.
- Preserve usable touch targets.
- Prevent actions from being clipped or obscured.

## 8. Accessibility

- Use appropriate dialog semantics.
- Provide a descriptive accessible name.
- Move focus into the dialog when opened.
- Keep keyboard focus within the dialog while active.
- Return focus to the original trigger when closed.
- Ensure cancel and confirmation actions have descriptive labels.
- Communicate loading and operation results to assistive technologies.

## 9. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.status.error`
- `color.status.error-subtle`
- `color.border.default`
- `spacing.3`
- `spacing.4`
- `spacing.5`
- `borderRadius.xl`
- `elevation.lg`

## 10. Validation Checklist

- [ ] Action and consequences are clearly described.
- [ ] Cancel never performs the operation.
- [ ] Confirmation triggers the correct operation.
- [ ] Duplicate submissions are prevented.
- [ ] Loading and failure states are handled.
- [ ] Failed operations preserve existing data.
- [ ] Destructive actions are visually distinguishable.
- [ ] Responsive behavior is usable.
- [ ] Focus management and accessibility are supported.
- [ ] Uses design tokens consistently.