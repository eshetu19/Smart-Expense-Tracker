# Icon Button Component

Category: Actions  


## 1. Purpose

Icon buttons allow users to trigger actions through recognizable icons.

They are useful when interface space is limited or when an action is conventionally represented by an icon.

## 2. Variants

### Default
- Neutral background or minimal visual treatment.
- Used for ordinary interface actions.
- Examples: Search, Notifications, More Options.

### Primary
- Uses the primary brand treatment.
- Reserved for important icon-based actions.

### Secondary
- Uses a subtle background or outlined treatment.
- Used for supporting actions.

### Destructive
- Uses the semantic error treatment.
- Used for destructive operations.

## 3. Sizes
..........................................
| Size   | Button dimensions | Icon size |
..........................................
| Small  | 32 × 32px         | 16px      |
| Medium | 40 × 40px         | 20px      |
| Large  | 48 × 48px         | 24px      |
..........................................
## 4. Anatomy

An icon button consists of:

1. Interactive button container.
2. Single icon.
3. Accessible name describing the action.

Icon buttons must not contain unnecessary text labels.

## 5. Visual States

- Default
- Hover
- Focus
- Pressed
- Disabled
- Loading, when applicable

## 6. Interaction Behavior

- Trigger the action associated with the icon.
- Provide visible interaction feedback.
- Support keyboard activation.
- Prevent interaction when disabled.
- Use tooltips where the action is not immediately recognizable.
- Provide confirmation for destructive actions when appropriate.

## 7. Responsive Behavior

- Maintain sufficient touch-target dimensions.
- Avoid placing icon buttons too close together.
- Keep icons visually centered.
- Preserve usability on narrow screens.

## 8. Accessibility

- Use semantic button elements.
- Every icon button must have an accessible name.
- Decorative icons should not create duplicate screen-reader announcements.
- Maintain visible keyboard focus.
- Never rely on the icon's appearance alone to communicate its purpose.

## 9. Design Token Dependencies

- `color.brand.primary`
- `color.text.primary`
- `color.text.secondary`
- `color.status.error`
- `spacing.2`
- `borderRadius.md`

## 10. Usage Guidelines

- Use consistent iconography throughout the application.
- Use Lucide icons as the proposed icon library.
- Avoid ambiguous or unfamiliar symbols.
- Provide tooltips for less familiar actions.
- Do not use icon buttons when a clear text button is more appropriate.
- Use destructive styling only for destructive operations.

