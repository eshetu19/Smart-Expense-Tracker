# Button Component

Category: Actions  


## 1. Purpose

Buttons allow users to initiate actions and operations within the application.

## 2. Variants

 ### Primary
- Used for the main action within a section or workflow.
- Uses the primary brand color.
- Examples: Add Transaction, Create Goal, Save Changes.

### Secondary
- Used for supporting actions.
- Uses a neutral or outlined treatment.
- Examples: Cancel, View Details.

### Tertiary
- Used for low-emphasis actions.
- Minimal visual treatment.
- Examples: Learn More, View All.

### Destructive
- Used for potentially harmful or irreversible actions.
- Uses the semantic error color.
- Examples: Delete Transaction, Remove Budget.

## 3. Sizes
.......................................
| Size   | Height| Horizontal padding |
.......................................
| Small  | 32px  |               12px |
| Medium | 40px  |               16px |
| Large  | 48px  |               24px |
.......................................
## 4. Anatomy

A button may contain:

1. Leading icon (optional).
2. Text label.
3. Trailing icon (optional).
4. Loading indicator (when processing).

Icon-to-label spacing: 8px.

## 5. Visual States

- Default
- Hover
- Focus
- Pressed
- Disabled
- Loading

Every state must provide clear visual feedback.

## 6. Interaction Behavior

- Buttons must provide immediate interaction feedback.
- Prevent unintended repeated submissions during processing.
- Loading buttons should communicate that an operation is in progress.
- Disabled buttons must not trigger actions.
- Destructive actions may require confirmation.

## 7. Responsive Behavior

- Maintain usable touch targets on mobile.
- Allow buttons to expand to full width where the layout requires it.
- Avoid text overflow.
- Preserve adequate spacing between adjacent actions.

## 8. Accessibility

- Use semantic button elements.
- Provide descriptive accessible names.
- Support keyboard activation.
- Maintain visible focus indicators.
- Communicate disabled and loading states appropriately.
- Do not rely on color alone to communicate button meaning.

## 9. Design Token Dependencies

- `color.brand.primary`
- `color.text.inverse`
- `color.status.error`
- `spacing.2`
- `spacing.3`
- `spacing.4`
- `spacing.6`
- `borderRadius.md`
- `fontSize.label`
- `fontWeight.medium`

## 10. Usage Guidelines

- Use one visually dominant primary action in a typical action group.
- Use secondary actions for supporting operations.
- Avoid multiple competing primary buttons.
- Use clear action-oriented labels.
- Do not use buttons for navigation when a link is more appropriate.

