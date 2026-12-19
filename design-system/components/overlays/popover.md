# Popover

## 1. Purpose

Displays contextual content in a floating panel anchored to a trigger element.

Use cases:
- Additional financial metric explanations
- Date-range shortcuts
- Lightweight filters
- Account or category details
- Contextual settings
- Supporting information for dashboard elements

## 2. Anatomy

1. Trigger element
2. Popover container
3. Optional header
4. Content area
5. Optional action controls
6. Optional close control
7. Optional directional indicator

## 3. Variants

- Informational: Displays short contextual explanations.
- Filter: Contains lightweight filtering controls.
- Action: Presents a small set of related actions.
- Rich Content: Displays more detailed contextual information.

Use a dialog when the interaction requires a larger, more focused workflow.

## 4. Placement

Supported placement options:

- Top
- Bottom
- Left
- Right

The popover should reposition automatically when there is insufficient space.

## 5. Behavior

- Open through an intentional trigger interaction.
- Associate the popover with its trigger.
- Close when the user clicks outside when appropriate.
- Support Escape to dismiss.
- Close after completing an action when appropriate.
- Keep interactive content usable while the popover is open.
- Avoid unexpected dismissal while users are interacting with its content.
- Prevent the popover from extending beyond the viewport.
- Keep the trigger and popover state synchronized.

## 6. Responsive Behavior

- Reposition according to available viewport space.
- Constrain width to prevent overflow.
- Allow content to scroll when necessary.
- Maintain usable touch targets.
- Consider a bottom sheet for complex mobile interactions.
- Avoid placing important controls outside the visible viewport.

## 7. Accessibility

- Provide an accessible relationship between trigger and content.
- Expose expanded or open state where appropriate.
- Support keyboard interaction.
- Ensure focus behavior is predictable.
- Do not rely exclusively on hover to reveal important information.
- Provide descriptive labels for interactive controls.
- Use appropriate semantics for the content rather than treating every popover as a dialog.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `elevation.md`
- `fontSize.body`
- `fontSize.caption`

## 9. Validation Checklist

- [ ] Trigger and content relationship is clear.
- [ ] Placement adapts to available space.
- [ ] Outside-click and Escape behavior are defined.
- [ ] Interactive content remains usable.
- [ ] Popover does not overflow the viewport.
- [ ] Mobile behavior is appropriate.
- [ ] Keyboard and assistive technology support is provided.
- [ ] Uses design tokens consistently.