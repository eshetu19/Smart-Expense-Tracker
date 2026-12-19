# Drawer

## 1. Purpose

Displays contextual content in a panel that slides into view from the edge of the screen.

Use cases:
- Transaction details
- Transaction filters
- Account details
- Quick editing workflows
- Supplementary dashboard information
- Mobile navigation when appropriate

## 2. Anatomy

1. Overlay backdrop, when applicable
2. Drawer container
3. Header
4. Title
5. Optional description
6. Main content area
7. Optional footer
8. Optional primary and secondary actions
9. Close control

## 3. Variants

- Right Drawer: Slides in from the right; suitable for transaction details and contextual information.
- Left Drawer: Slides in from the left; suitable for navigation or filters.
- Bottom Drawer: Slides upward from the bottom; suitable for mobile interactions.
- Full-Height Drawer: Uses the available viewport height for longer content.

## 4. Behavior

- Open in response to an intentional user action.
- Close through the close control or an appropriate dismissal action.
- Support Escape when dismissal is safe.
- Handle backdrop interaction according to the importance of the operation.
- Return focus to the triggering element when closed.
- Prevent unintended interaction with background content when modal behavior is required.
- Preserve entered information when appropriate.
- Handle unsaved changes before dismissal.
- Keep drawer actions consistent with the relevant workflow.

## 5. Responsive Behavior

- Use side drawers when sufficient horizontal space exists.
- Consider bottom drawers on narrow screens.
- Constrain drawer dimensions to the viewport.
- Allow long content to scroll independently.
- Keep important actions accessible.
- Prevent content from being clipped or obscured.

## 6. Accessibility

- Use appropriate dialog semantics when the drawer behaves as a modal.
- Provide an accessible name.
- Manage keyboard focus correctly.
- Support Escape when dismissal is appropriate.
- Return focus to the original trigger.
- Ensure all controls are keyboard accessible.
- Communicate the drawer's purpose clearly to assistive technologies.

## 7. Design Token Dependencies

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

## 8. Validation Checklist

- [ ] Drawer direction matches its purpose.
- [ ] Open and close behavior is predictable.
- [ ] Background interaction is handled correctly.
- [ ] Unsaved changes are protected.
- [ ] Long content scrolls appropriately.
- [ ] Responsive layouts are usable.
- [ ] Focus management is correct.
- [ ] Accessibility semantics are implemented.
- [ ] Uses design tokens consistently.