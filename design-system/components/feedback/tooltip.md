# Tooltip

## 1. Purpose

Displays a short contextual explanation when users interact with or focus on an interface element.

Use cases:
- Explaining icon-only buttons
- Clarifying financial metrics
- Providing additional context for chart elements
- Explaining unfamiliar controls

## 2. Variants

- Default: Short text explanation.
- With Shortcut: Displays a keyboard shortcut alongside the explanation.
- Rich Tooltip: Provides additional structured information when a simple tooltip is insufficient.

Use rich tooltips sparingly. Detailed content should generally use a popover instead.

## 3. Placement

Supported placements:
- Top
- Bottom
- Left
- Right

The tooltip should automatically reposition when there is insufficient viewport space.

## 4. Anatomy

1. Tooltip container
2. Text content
3. Optional keyboard shortcut
4. Optional directional arrow

## 5. Behavior

- Display on hover for pointer users.
- Display on keyboard focus.
- Support touch interaction where necessary without making essential information inaccessible.
- Hide when the triggering element loses focus or pointer interaction ends.
- Avoid obstructing the element being explained.
- Include a small delay before appearing to prevent unnecessary visual interruptions.
- Do not make essential actions or information available only through tooltips.
- Avoid interactive controls inside standard tooltips.

## 6. Responsive Behavior

- Keep tooltip content within the viewport.
- Reposition automatically when space is limited.
- Use concise text on smaller screens.
- Do not depend exclusively on hover for mobile interaction.

## 7. Accessibility

- Associate tooltip content with its triggering element.
- Support keyboard focus.
- Ensure tooltip text is available to assistive technologies.
- Do not make tooltips the only source of essential instructions.
- Maintain sufficient text and background contrast.
- Ensure tooltips do not disappear before users can reasonably read them.

## 8. Design Token Dependencies

- `color.background.surface-inverse`
- `color.text.inverse`
- `spacing.2`
- `spacing.3`
- `borderRadius.sm`
- `elevation.md`
- `fontSize.caption`

## 9. Validation Checklist

- [ ] Appears for pointer hover and keyboard focus.
- [ ] Uses concise explanatory text.
- [ ] Repositions within the viewport.
- [ ] Does not obstruct important controls.
- [ ] Works appropriately on touch devices.
- [ ] Supports assistive technologies.
- [ ] Does not contain essential information exclusively.
- [ ] Uses design tokens consistently.