# Modal / Dialog

## 1. Purpose

Presents focused content or an interaction above the current page without navigating away.

Use cases:
- Create or edit transactions
- Create or edit budgets
- Create or edit savings goals
- View important transaction details
- Configure application settings
- Confirm important operations

## 2. Anatomy

1. Overlay backdrop
2. Dialog container
3. Header
4. Title
5. Optional description
6. Main content area
7. Optional footer
8. Primary action
9. Secondary action
10. Close control

## 3. Variants

- Form Dialog: Contains a form for creating or editing records.
- Information Dialog: Presents detailed information.
- Confirmation Dialog: Requests confirmation before an important action.
- Custom Dialog: Supports more complex, task-specific content.

## 4. Sizes

Use the smallest width that comfortably supports the content.

Suggested initial widths:
.......................
| Size        | Width |
.......................
| Small       | 400px |
| Medium      | 560px |
| Large       | 720px |
| Extra Large | 900px |
.......................
These are initial specifications and should be validated against actual screen layouts.

## 5. Behavior

- Open in response to a clear user action.
- Close through the close control or an appropriate dismissal action.
- Support Escape to close when dismissal is safe.
- Handle backdrop clicks according to the importance of the operation.
- Prevent background interaction while modal content is active.
- Return focus to the element that opened the dialog.
- Prevent duplicate form submissions.
- Show loading and validation states during submission.
- Do not close a dialog containing unsaved changes without appropriate handling.
- Display operation results only after the underlying operation succeeds.

## 6. Form Dialog Rules

- Use clear titles and descriptions.
- Group related fields logically.
- Keep primary and secondary actions visually distinct.
- Place validation messages near their corresponding fields.
- Preserve user-entered values when submission fails.
- Make destructive actions visually distinguishable.
- Avoid unnecessarily long forms inside small dialogs.

## 7. Responsive Behavior

- Constrain dialog width to the viewport.
- Use appropriate mobile spacing.
- Allow the content area to scroll when necessary.
- Keep important actions accessible.
- Consider a full-screen or bottom-sheet presentation for complex mobile interactions.
- Prevent the dialog from extending beyond the visible viewport.

## 8. Accessibility

- Use appropriate dialog semantics.
- Provide an accessible dialog name.
- Associate descriptions with the dialog when applicable.
- Move focus into the dialog when opened.
- Keep keyboard focus within the modal while it is active.
- Support Escape when dismissal is appropriate.
- Return focus to the original trigger when closed.
- Ensure all controls are keyboard accessible.

## 9. Design Token Dependencies

- `color.background.surface`
- `color.background.overlay`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `spacing.4`
- `spacing.5`
- `spacing.6`
- `borderRadius.xl`
- `elevation.lg`

## 10. Validation Checklist

- [ ] Dialog purpose and variant are clear.
- [ ] Width and layout fit the content.
- [ ] Open and close behavior is predictable.
- [ ] Unsaved changes are handled appropriately.
- [ ] Background interaction is controlled.
- [ ] Submission and validation states are supported.
- [ ] Responsive behavior is usable.
- [ ] Focus management and keyboard accessibility work.
- [ ] Uses design tokens consistently.